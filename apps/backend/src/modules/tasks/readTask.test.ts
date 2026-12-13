import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest'
import { createDb } from '../../infra/db.ts'
import { aUser, joinBoard, startApp, type TestUser } from '../../testing/app.ts'

// Twake Chat shows a card for a pasted link `boards/<boardId>?task=<key>`:
// it reads that one task by board and key.
//   GET /api/boards/:boardId/task?key=<key>
//   200 { key, title, status, done, assignees: [{ displayName, userId }],
//         dueDate, id, sectionId, estimate, canEdit, canMove }
const CHAT_ORIGIN = 'https://chat.example.com'

let api: Awaited<ReturnType<typeof startApp>>
const { sql, db } = createDb(inject('databaseUrl'))

beforeAll(async () => {
  api = await startApp({ taskAllowedOrigins: [CHAT_ORIGIN] })
})

afterAll(async () => {
  await api.close()
  await sql.end()
})

interface Board {
  id: string
  sections: { id: string; name: string; category: string }[]
}

async function aBoard(owner: TestUser) {
  const board = (
    await api.as(owner).post('/boards', { name: 'Design', keyPrefix: 'DES' })
  ).json<Board>()
  const add = async (title: string, sectionId = board.sections[0]?.id) =>
    (
      await api
        .as(owner)
        .post(`/boards/${board.id}/tasks`, { sectionId, title })
    ).json<{ id: string; key: string }>()
  return { board, add }
}

const read = (user: TestUser, boardId: string, key: string) =>
  api.as(user).get(`/boards/${boardId}/task?key=${key}`)

// A token of Chat's audience, listed for writes; one of Twake Space's, which
// is listed for search only.
const WRITE = { searchOnly: true, search: false, taskWrite: true }
const SEARCH_ONLY = { searchOnly: true, search: true, taskWrite: false }
const readWith = (
  user: TestUser,
  boardId: string,
  claims: Record<string, unknown>
) =>
  api.inject({
    method: 'GET',
    url: `/api/boards/${boardId}/task?key=DES-1`,
    headers: { authorization: `Bearer ${api.tokenOf(user, claims)}` }
  })

describe('reading one task by board and key', () => {
  it('gives its key, title, status, open state, assignees and due date', async () => {
    const owner = aUser({ name: 'Alice Martin' })
    const { board, add } = await aBoard(owner)
    const first = board.sections[0]
    const task = await add('Draw the logo')
    await api.as(owner).patch(`/boards/${board.id}/tasks/${task.id}`, {
      dueDate: '2026-12-24'
    })
    await api.as(owner).put(`/boards/${board.id}/tasks/${task.id}/assignees`, {
      userIds: [owner.userId]
    })

    const response = await read(owner, board.id, 'DES-1')

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({
      key: 'DES-1',
      title: 'Draw the logo',
      status: first?.name,
      done: false,
      assignees: [{ displayName: 'Alice Martin', userId: owner.userId }],
      dueDate: '2026-12-24',
      id: task.id,
      sectionId: first?.id,
      estimate: null,
      canEdit: true,
      canMove: true
    })
  })

  it('shows the e-mail of an assignee who has no name', async () => {
    const owner = aUser({ email: 'nameless@example.com' })
    const { board, add } = await aBoard(owner)
    const task = await add('Logo')
    await api.as(owner).put(`/boards/${board.id}/tasks/${task.id}/assignees`, {
      userIds: [owner.userId]
    })

    const { assignees } = (await read(owner, board.id, 'DES-1')).json<{
      assignees: { displayName: string; userId: string }[]
    }>()

    expect(assignees).toEqual([
      { displayName: 'nameless@example.com', userId: owner.userId }
    ])
  })

  it('has no assignee and no due date for a bare task', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    await add('Logo')

    expect((await read(owner, board.id, 'DES-1')).json()).toMatchObject({
      assignees: [],
      dueDate: null
    })
  })

  it('says a task done, with the name of its column, once completed', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    const done = board.sections.find(
      section => section.category === 'completed'
    )
    if (!done) throw new Error('no completed section')
    const task = await add('Logo')
    await api.as(owner).post(`/boards/${board.id}/tasks/${task.id}/move`, {
      sectionId: done.id
    })

    expect((await read(owner, board.id, 'DES-1')).json()).toMatchObject({
      done: true,
      status: done.name
    })
  })

  it('finds the task asked for among the others of the board', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    await add('First')
    await add('Second')

    expect((await read(owner, board.id, 'DES-2')).json()).toMatchObject({
      key: 'DES-2',
      title: 'Second'
    })
  })

  it('lets a member who only views the board read it', async () => {
    const owner = aUser()
    const viewer = aUser({ organizationId: owner.organizationId })
    const { board, add } = await aBoard(owner)
    await add('Logo')
    await joinBoard(db, owner, board.id, viewer, 'viewer')

    expect((await read(viewer, board.id, 'DES-1')).statusCode).toBe(200)
  })

  it('reads the task with a token good for search only, as Chat sends it', async () => {
    const owner = aUser()
    const viewer = aUser({ organizationId: owner.organizationId })
    const { board, add } = await aBoard(owner)
    await add('Logo')
    await joinBoard(db, owner, board.id, viewer, 'viewer')

    const full = await read(viewer, board.id, 'DES-1')
    const searchOnly = await api.inject({
      method: 'GET',
      url: `/api/boards/${board.id}/task?key=DES-1`,
      headers: {
        authorization: `Bearer ${api.tokenOf(viewer, { searchOnly: true })}`
      }
    })

    expect(searchOnly.statusCode).toBe(200)
    expect(searchOnly.json()).toEqual(full.json())
  })
})

describe('what the card needs to edit a task', () => {
  it('gives the estimate in days, and null for a task without one', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    const task = await add('Logo')
    await add('Poster')
    await api.as(owner).patch(`/boards/${board.id}/tasks/${task.id}`, {
      estimate: 3
    })

    expect((await read(owner, board.id, 'DES-1')).json()).toMatchObject({
      estimate: 3
    })
    expect((await read(owner, board.id, 'DES-2')).json()).toMatchObject({
      estimate: null
    })
  })

  it('gives a null section for a task outside every section', async () => {
    const owner = aUser()
    const { board } = await aBoard(owner)
    const loose = (
      await api
        .as(owner)
        .post(`/boards/${board.id}/tasks`, { sectionId: null, title: 'Loose' })
    ).json<{ key: string }>()

    expect((await read(owner, board.id, loose.key)).json()).toMatchObject({
      sectionId: null,
      status: null
    })
  })

  it('says an editor can edit with a full token and with a write token', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    await add('Logo')

    const full = await read(owner, board.id, 'DES-1')
    const write = await readWith(owner, board.id, WRITE)

    expect(full.json()).toMatchObject({ canEdit: true })
    expect(write.statusCode).toBe(200)
    expect(write.json()).toMatchObject({ canEdit: true })
  })

  it('says a viewer cannot edit', async () => {
    const owner = aUser()
    const viewer = aUser({ organizationId: owner.organizationId })
    const { board, add } = await aBoard(owner)
    await add('Logo')
    await joinBoard(db, owner, board.id, viewer, 'viewer')

    expect((await read(viewer, board.id, 'DES-1')).json()).toMatchObject({
      canEdit: false
    })
    expect((await readWith(viewer, board.id, WRITE)).json()).toMatchObject({
      canEdit: false
    })
  })

  it('says an editor whose token is of a search-only app cannot edit', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    await add('Logo')

    const response = await readWith(owner, board.id, SEARCH_ONLY)

    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({ canEdit: false })
  })

  it('says an editor can move a plain task, a viewer and a search-only token cannot', async () => {
    const owner = aUser()
    const viewer = aUser({ organizationId: owner.organizationId })
    const { board, add } = await aBoard(owner)
    await add('Logo')
    await joinBoard(db, owner, board.id, viewer, 'viewer')

    expect((await read(owner, board.id, 'DES-1')).json()).toMatchObject({
      canMove: true
    })
    expect((await readWith(owner, board.id, WRITE)).json()).toMatchObject({
      canMove: true
    })
    expect((await read(viewer, board.id, 'DES-1')).json()).toMatchObject({
      canMove: false
    })
    expect((await readWith(owner, board.id, SEARCH_ONLY)).json()).toMatchObject(
      { canMove: false }
    )
  })

  it('says a subtask can be edited but not moved, and the routes agree', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    const parent = await add('Logo')
    const child = (
      await api.as(owner).post(`/boards/${board.id}/tasks`, {
        title: 'Sketch',
        parentId: parent.id
      })
    ).json<{ id: string; key: string }>()
    const second = board.sections[1]

    const card = (await read(owner, board.id, child.key)).json<unknown>()
    const assigned = await api
      .as(owner)
      .put(`/boards/${board.id}/tasks/${child.id}/assignees`, {
        userIds: [owner.userId]
      })
    const moved = await api
      .as(owner)
      .post(`/boards/${board.id}/tasks/${child.id}/move`, {
        sectionId: second?.id
      })

    expect(assigned.statusCode).toBe(204)
    expect(card).toMatchObject({ canEdit: true, canMove: false })
    expect(moved.statusCode).toBeGreaterThanOrEqual(400)
    expect((await read(owner, board.id, child.key)).json()).toMatchObject({
      assignees: [{ userId: owner.userId }]
    })
  })

  it('still reads an archived task, says it cannot be edited nor moved, and refuses both writes', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    const task = await add('Logo')
    const second = board.sections[1]
    await api.as(owner).post(`/boards/${board.id}/tasks/${task.id}/archive`, {})

    const response = await read(owner, board.id, 'DES-1')
    const moved = await api
      .as(owner)
      .post(`/boards/${board.id}/tasks/${task.id}/move`, {
        sectionId: second?.id
      })
    const assigned = await api
      .as(owner)
      .put(`/boards/${board.id}/tasks/${task.id}/assignees`, {
        userIds: [owner.userId]
      })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({
      title: 'Logo',
      canEdit: false,
      canMove: false
    })
    expect(moved.statusCode).toBeGreaterThanOrEqual(400)
    expect(assigned.statusCode).toBeGreaterThanOrEqual(400)
  })

  it('tells of an archived board what its write routes answer', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    const task = await add('Logo')
    const second = board.sections[1]
    await api.as(owner).post(`/boards/${board.id}/archive`, {})

    const response = await read(owner, board.id, 'DES-1')
    const moved = await api
      .as(owner)
      .post(`/boards/${board.id}/tasks/${task.id}/move`, {
        sectionId: second?.id
      })
    const assigned = await api
      .as(owner)
      .put(`/boards/${board.id}/tasks/${task.id}/assignees`, {
        userIds: [owner.userId]
      })

    expect(moved.statusCode).toBe(409)
    expect(assigned.statusCode).toBe(409)
    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({ canEdit: false, canMove: false })
  })
})

describe('refusals of the task read', () => {
  it('answers 404 to someone who is not a member, as for a board that does not exist', async () => {
    const owner = aUser()
    const stranger = aUser()
    const { board, add } = await aBoard(owner)
    await add('Secret plan')

    const refused = await read(stranger, board.id, 'DES-1')
    const missing = await read(
      stranger,
      '00000000-0000-4000-8000-000000000000',
      'DES-1'
    )

    expect(refused.statusCode).toBe(404)
    expect(refused.body).not.toContain('Secret plan')
    expect(refused.json()).toEqual(missing.json())
  })

  it('answers 404 to a member for a key the board does not have', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    await add('Logo')

    expect((await read(owner, board.id, 'DES-1')).statusCode).toBe(200)
    expect((await read(owner, board.id, 'DES-99')).statusCode).toBe(404)
  })

  it('does not read a key of another board', async () => {
    const owner = aUser()
    const design = await aBoard(owner)
    const other = (
      await api.as(owner).post('/boards', { name: 'Home', keyPrefix: 'HOM' })
    ).json<Board>()
    await design.add('Logo')

    expect((await read(owner, design.board.id, 'DES-1')).statusCode).toBe(200)
    expect((await read(owner, other.id, 'DES-1')).statusCode).toBe(404)
  })

  it('answers 401 without a token', async () => {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    await add('Logo')

    const response = await api.inject({
      method: 'GET',
      url: `/api/boards/${board.id}/task?key=DES-1`
    })

    expect(response.statusCode).toBe(401)
    expect(response.body).not.toContain('Logo')
  })

  it('refuses a request with no key', async () => {
    const owner = aUser()
    const { board } = await aBoard(owner)

    expect(
      (await api.as(owner).get(`/boards/${board.id}/task`)).statusCode
    ).toBe(400)
  })
})

describe('CORS of the task read', () => {
  async function aTaskUrl() {
    const owner = aUser()
    const { board, add } = await aBoard(owner)
    await add('Logo')
    return {
      url: `/api/boards/${board.id}/task?key=DES-1`,
      headers: { authorization: `Bearer ${api.tokenOf(owner)}` }
    }
  }

  it('lets the Chat origin read the task, and only the listed ones', async () => {
    const { url, headers } = await aTaskUrl()

    const allowed = await api.inject({
      method: 'GET',
      url,
      headers: { ...headers, origin: CHAT_ORIGIN }
    })
    const unknown = await api.inject({
      method: 'GET',
      url,
      headers: { ...headers, origin: 'https://evil.example.com' }
    })

    expect(allowed.statusCode).toBe(200)
    expect(allowed.headers['access-control-allow-origin']).toBe(CHAT_ORIGIN)
    expect(allowed.headers['access-control-allow-credentials']).toBeUndefined()
    expect(allowed.headers.vary).toMatch(/origin/i)
    expect(unknown.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('lets the Chat origin read a refusal', async () => {
    const { url } = await aTaskUrl()

    const response = await api.inject({
      method: 'GET',
      url,
      headers: { origin: CHAT_ORIGIN }
    })

    expect(response.statusCode).toBe(401)
    expect(response.headers['access-control-allow-origin']).toBe(CHAT_ORIGIN)
  })

  it('answers the preflight of the Chat origin, and only that one', async () => {
    const { url } = await aTaskUrl()
    const preflight = (origin: string) =>
      api.inject({
        method: 'OPTIONS',
        url,
        headers: {
          origin,
          'access-control-request-method': 'GET',
          'access-control-request-headers': 'authorization'
        }
      })

    const allowed = await preflight(CHAT_ORIGIN)
    const unknown = await preflight('https://evil.example.com')

    expect(allowed.statusCode).toBe(204)
    expect(allowed.headers).toMatchObject({
      'access-control-allow-origin': CHAT_ORIGIN,
      'access-control-allow-methods': 'GET',
      'access-control-allow-headers': 'Authorization'
    })
    expect(unknown.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('opens no other route to the Chat origin', async () => {
    const owner = aUser()
    const response = await api.inject({
      method: 'GET',
      url: '/api/boards',
      headers: {
        authorization: `Bearer ${api.tokenOf(owner)}`,
        origin: CHAT_ORIGIN
      }
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('opens the task read to no origin when none is listed', async () => {
    const quiet = await startApp()
    try {
      const owner = aUser()
      const board = (
        await quiet
          .as(owner)
          .post('/boards', { name: 'Design', keyPrefix: 'DES' })
      ).json<Board>()
      await quiet.as(owner).post(`/boards/${board.id}/tasks`, {
        sectionId: board.sections[0]?.id,
        title: 'Logo'
      })

      const response = await quiet.inject({
        method: 'GET',
        url: `/api/boards/${board.id}/task?key=DES-1`,
        headers: {
          authorization: `Bearer ${quiet.tokenOf(owner)}`,
          origin: CHAT_ORIGIN
        }
      })

      expect(response.statusCode).toBe(200)
      expect(response.headers['access-control-allow-origin']).toBeUndefined()
    } finally {
      await quiet.close()
    }
  })
})
