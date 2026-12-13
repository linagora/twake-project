import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest'
import { createDb } from '../../infra/db.ts'
import { aUser, joinBoard, startApp, type TestUser } from '../../testing/app.ts'

// The card of Twake Chat changes a task's section and assignees. Its token is
// of an audience listed in OIDC_TASK_WRITE_AUDIENCES, which is good for
// these routes alone:
//   GET  /api/boards/:boardId/task/options
//        200 { sections: [{ id, name }], members: [{ userId, displayName }] }
//   POST /api/boards/:boardId/tasks/:taskId/move       { sectionId } 204
//   PUT  /api/boards/:boardId/tasks/:taskId/assignees  { userIds }   204
// A token of OIDC_SEARCH_AUDIENCES alone (Twake Space) never writes.
const CHAT_ORIGIN = 'https://chat.example.com'

let api: Awaited<ReturnType<typeof startApp>>
const { sql, db } = createDb(inject('databaseUrl'))

beforeAll(async () => {
  api = await startApp({
    taskAllowedOrigins: [CHAT_ORIGIN],
    searchAllowedOrigins: [CHAT_ORIGIN]
  })
})

afterAll(async () => {
  await api.close()
  await sql.end()
})

// How each token is issued.
const WRITE = { searchOnly: true, search: false, taskWrite: true }
const SEARCH_ONLY = { searchOnly: true, search: true, taskWrite: false }

interface Board {
  id: string
  sections: { id: string; name: string; category: string }[]
}

async function aBoard() {
  const owner = aUser({ name: 'Alice Martin' })
  const editor = aUser({
    name: 'Eve Editor',
    organizationId: owner.organizationId
  })
  const viewer = aUser({
    name: 'Victor Viewer',
    organizationId: owner.organizationId
  })
  const stranger = aUser()
  const board = (
    await api.as(owner).post('/boards', { name: 'Design', keyPrefix: 'DES' })
  ).json<Board>()
  await joinBoard(db, owner, board.id, editor, 'editor')
  await joinBoard(db, owner, board.id, viewer, 'viewer')
  const [first, second] = board.sections
  if (!first || !second) throw new Error('no default sections')
  const task = (
    await api.as(owner).post(`/boards/${board.id}/tasks`, {
      sectionId: first.id,
      title: 'Logo'
    })
  ).json<{ id: string }>()
  return { owner, editor, viewer, stranger, board, first, second, task }
}

const send = (
  user: TestUser,
  claims: Record<string, unknown>,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  payload?: object
) =>
  api.inject({
    method,
    url: `/api${path}`,
    headers: { authorization: `Bearer ${api.tokenOf(user, claims)}` },
    ...(payload && { payload })
  })

const readCard = async (user: TestUser, boardId: string) =>
  (await send(user, {}, 'GET', `/boards/${boardId}/task?key=DES-1`)).json<{
    sectionId: string | null
    assignees: { userId: string }[]
  }>()

describe('the choices of the card', () => {
  it('lists the sections in the order of the board', async () => {
    const { owner, editor, board } = await aBoard()
    await api.as(owner).post(`/boards/${board.id}/sections`, {
      name: 'Review',
      category: 'started'
    })

    const whole = (await api.as(owner).get(`/boards/${board.id}`)).json<Board>()
    const response = await send(
      editor,
      WRITE,
      'GET',
      `/boards/${board.id}/task/options`
    )

    expect(response.statusCode).toBe(200)
    expect(response.json<{ sections: unknown[] }>().sections).toEqual(
      whole.sections.map(({ id, name }) => ({ id, name }))
    )
    expect(
      response.json<{ sections: { name: string }[] }>().sections.at(-1)?.name
    ).toBe('Review')
  })

  it('lists the members of the project, with their name or their e-mail', async () => {
    const { owner, editor, viewer, board } = await aBoard()
    const nameless = aUser({ organizationId: owner.organizationId })
    await joinBoard(db, owner, board.id, nameless, 'editor')
    // A name is saved when the person loads their boards; nameless never did.
    for (const person of [owner, editor, viewer]) {
      await api.as(person).get('/boards')
    }

    const { members } = (
      await send(owner, WRITE, 'GET', `/boards/${board.id}/task/options`)
    ).json<{ members: { userId: string; displayName: string }[] }>()

    expect(members).toHaveLength(4)
    expect(members).toEqual(
      expect.arrayContaining([
        { userId: owner.userId, displayName: 'Alice Martin' },
        { userId: editor.userId, displayName: 'Eve Editor' },
        { userId: viewer.userId, displayName: 'Victor Viewer' },
        { userId: nameless.userId, displayName: nameless.email }
      ])
    )
  })

  it('lists exactly the people the assignees route accepts', async () => {
    const { owner, stranger, board, task } = await aBoard()
    const { members } = (
      await send(owner, WRITE, 'GET', `/boards/${board.id}/task/options`)
    ).json<{ members: { userId: string }[] }>()
    const at = `/boards/${board.id}/tasks/${task.id}/assignees`

    const everyone = await api
      .as(owner)
      .put(at, { userIds: members.map(member => member.userId) })
    const outsider = await api.as(owner).put(at, { userIds: [stranger.userId] })

    expect(everyone.statusCode).toBe(204)
    expect(outsider.statusCode).toBeGreaterThanOrEqual(400)
    expect(members.map(member => member.userId)).not.toContain(stranger.userId)
  })

  it('is open to an editor with a full token and with a write token', async () => {
    const { editor, board } = await aBoard()
    const url = `/boards/${board.id}/task/options`

    expect((await send(editor, {}, 'GET', url)).statusCode).toBe(200)
    expect((await send(editor, WRITE, 'GET', url)).statusCode).toBe(200)
  })

  it('is refused to a viewer, whatever the token', async () => {
    const { viewer, board } = await aBoard()
    const url = `/boards/${board.id}/task/options`

    expect((await send(viewer, {}, 'GET', url)).statusCode).toBe(403)
    expect((await send(viewer, WRITE, 'GET', url)).statusCode).toBe(403)
  })

  it('answers 404 to a stranger, as for a board that does not exist', async () => {
    const { stranger, board } = await aBoard()

    const refused = await send(
      stranger,
      WRITE,
      'GET',
      `/boards/${board.id}/task/options`
    )
    const missing = await send(
      stranger,
      WRITE,
      'GET',
      '/boards/00000000-0000-4000-8000-000000000000/task/options'
    )

    expect(refused.statusCode).toBe(404)
    expect(refused.body).not.toContain('Alice Martin')
    expect(refused.json()).toEqual(missing.json())
  })

  it('answers 401 without a token and to a token of search only', async () => {
    const { editor, board } = await aBoard()
    const url = `/boards/${board.id}/task/options`

    const bare = await api.inject({ method: 'GET', url: `/api${url}` })
    const searchOnly = await send(editor, SEARCH_ONLY, 'GET', url)

    expect(bare.statusCode).toBe(401)
    expect(searchOnly.statusCode).toBe(401)
    expect(searchOnly.body).not.toContain('Eve Editor')
  })
})

describe('what a token of a write audience may reach', () => {
  const search = (user: TestUser, claims: Record<string, unknown>) =>
    send(user, claims, 'GET', '/search?q=Logo')

  it('is refused on the search when it carries no search audience', async () => {
    const { owner } = await aBoard()

    const refused = await search(owner, WRITE)

    expect(refused.statusCode).toBe(401)
  })

  it('searches and writes when its audience is in both lists', async () => {
    const { owner, board, second, task } = await aBoard()
    const both = { searchOnly: true, search: true, taskWrite: true }

    const found = await search(owner, both)
    const moved = await send(
      owner,
      both,
      'POST',
      `/boards/${board.id}/tasks/${task.id}/move`,
      { sectionId: second.id }
    )

    expect(found.statusCode).toBe(200)
    expect(moved.statusCode).toBe(204)
  })

  it('searches with a search-only token, which does not write', async () => {
    const { owner, board, second, task } = await aBoard()

    const found = await search(owner, SEARCH_ONLY)
    const moved = await send(
      owner,
      SEARCH_ONLY,
      'POST',
      `/boards/${board.id}/tasks/${task.id}/move`,
      { sectionId: second.id }
    )

    expect(found.statusCode).toBe(200)
    expect(moved.statusCode).toBe(401)
  })
})

describe('changing a task with the token of Chat', () => {
  it('moves it to a section, and the card then shows it', async () => {
    const { editor, board, second, task } = await aBoard()

    const response = await send(
      editor,
      WRITE,
      'POST',
      `/boards/${board.id}/tasks/${task.id}/move`,
      { sectionId: second.id }
    )

    expect(response.statusCode).toBe(204)
    expect((await readCard(editor, board.id)).sectionId).toBe(second.id)
  })

  it('moves it out of every section', async () => {
    const { editor, board, task } = await aBoard()

    const response = await send(
      editor,
      WRITE,
      'POST',
      `/boards/${board.id}/tasks/${task.id}/move`,
      { sectionId: null }
    )

    expect(response.statusCode).toBe(204)
    expect((await readCard(editor, board.id)).sectionId).toBeNull()
  })

  it('sets its assignees, and the card then shows them', async () => {
    const { owner, editor, board, task } = await aBoard()
    const at = `/boards/${board.id}/tasks/${task.id}/assignees`

    const response = await send(editor, WRITE, 'PUT', at, {
      userIds: [owner.userId, editor.userId]
    })
    const assigned = (await readCard(editor, board.id)).assignees

    expect(response.statusCode).toBe(204)
    expect(assigned.map(a => a.userId).sort()).toEqual(
      [owner.userId, editor.userId].sort()
    )

    await send(editor, WRITE, 'PUT', at, { userIds: [] })
    expect((await readCard(editor, board.id)).assignees).toEqual([])
  })

  it('refuses someone who is not a member of the project as an assignee', async () => {
    const { editor, stranger, board, task } = await aBoard()

    const response = await send(
      editor,
      WRITE,
      'PUT',
      `/boards/${board.id}/tasks/${task.id}/assignees`,
      { userIds: [stranger.userId] }
    )

    expect(response.statusCode).toBeGreaterThanOrEqual(400)
    expect((await readCard(editor, board.id)).assignees).toEqual([])
  })

  it('refuses a viewer, and changes nothing', async () => {
    const { viewer, board, first, second, task } = await aBoard()
    const at = `/boards/${board.id}/tasks/${task.id}`

    const move = await send(viewer, WRITE, 'POST', `${at}/move`, {
      sectionId: second.id
    })
    const assign = await send(viewer, WRITE, 'PUT', `${at}/assignees`, {
      userIds: [viewer.userId]
    })

    expect(move.statusCode).toBe(403)
    expect(assign.statusCode).toBe(403)
    const card = await readCard(viewer, board.id)
    expect(card.sectionId).toBe(first.id)
    expect(card.assignees).toEqual([])
  })

  it('refuses a token of search only with 401, and changes nothing', async () => {
    const { editor, board, first, second, task } = await aBoard()
    const at = `/boards/${board.id}/tasks/${task.id}`

    const move = await send(editor, SEARCH_ONLY, 'POST', `${at}/move`, {
      sectionId: second.id
    })
    const assign = await send(editor, SEARCH_ONLY, 'PUT', `${at}/assignees`, {
      userIds: [editor.userId]
    })

    expect(move.statusCode).toBe(401)
    expect(assign.statusCode).toBe(401)
    const card = await readCard(editor, board.id)
    expect(card.sectionId).toBe(first.id)
    expect(card.assignees).toEqual([])
  })

  it('answers 404 to a stranger, and 401 without a token', async () => {
    const { stranger, board, second, task } = await aBoard()
    const at = `/boards/${board.id}/tasks/${task.id}/move`

    const refused = await send(stranger, WRITE, 'POST', at, {
      sectionId: second.id
    })
    const bare = await api.inject({
      method: 'POST',
      url: `/api${at}`,
      payload: { sectionId: second.id }
    })

    expect(refused.statusCode).toBe(404)
    expect(bare.statusCode).toBe(401)
  })
})

describe('what a token of Chat does not open', () => {
  it('is refused with 401 on the other routes', async () => {
    const { owner, board, task } = await aBoard()
    const at = `/boards/${board.id}/tasks/${task.id}`

    const refused = [
      await send(owner, WRITE, 'GET', '/boards'),
      await send(owner, WRITE, 'GET', `/boards/${board.id}`),
      await send(owner, WRITE, 'PATCH', at, { title: 'Hacked' }),
      await send(owner, WRITE, 'DELETE', at),
      await send(owner, WRITE, 'POST', `${at}/complete`, {
        state: 'completed'
      }),
      await send(owner, WRITE, 'POST', `/boards/${board.id}/tasks`, {
        sectionId: null,
        title: 'New'
      }),
      await send(owner, WRITE, 'GET', `${at}/description`)
    ]

    expect(refused.map(response => response.statusCode)).toEqual(
      refused.map(() => 401)
    )
    const card = (
      await api.as(owner).get(`/boards/${board.id}/task?key=DES-1`)
    ).json<{ title: string }>()
    expect(card.title).toBe('Logo')
  })
})

describe('CORS of the card', () => {
  const preflight = (
    origin: string,
    url: string,
    method: string,
    headers = 'authorization, content-type'
  ) =>
    api.inject({
      method: 'OPTIONS',
      url,
      headers: {
        origin,
        'access-control-request-method': method,
        'access-control-request-headers': headers
      }
    })

  const routes = (boardId: string, taskId: string) =>
    [
      ['options', 'GET', `/api/boards/${boardId}/task/options`],
      ['move', 'POST', `/api/boards/${boardId}/tasks/${taskId}/move`],
      ['assignees', 'PUT', `/api/boards/${boardId}/tasks/${taskId}/assignees`]
    ] as const

  it.each(['options', 'move', 'assignees'] as const)(
    'answers the preflight of the Chat origin on %s, and only that one',
    async name => {
      const { board, task } = await aBoard()
      const route = routes(board.id, task.id).find(([n]) => n === name)
      if (!route) throw new Error('no route')
      const [, method, url] = route

      const allowed = await preflight(CHAT_ORIGIN, url, method)
      const unknown = await preflight('https://evil.example.com', url, method)

      expect(allowed.statusCode).toBe(204)
      expect(allowed.headers['access-control-allow-origin']).toBe(CHAT_ORIGIN)
      expect(allowed.headers['access-control-allow-methods']).toBe(method)
      expect(
        String(allowed.headers['access-control-allow-headers'])
          .split(',')
          .map(header => header.trim().toLowerCase())
          .sort()
      ).toEqual(['authorization', 'content-type'])
      expect(unknown.headers['access-control-allow-origin']).toBeUndefined()
    }
  )

  it('lets the Chat origin read the answer of a change, and a refusal of it', async () => {
    const { editor, board, second, task } = await aBoard()
    const url = `/api/boards/${board.id}/tasks/${task.id}/move`
    const call = (origin: string, token: string | null) =>
      api.inject({
        method: 'POST',
        url,
        headers: {
          origin,
          ...(token && { authorization: `Bearer ${token}` })
        },
        payload: { sectionId: second.id }
      })

    const done = await call(CHAT_ORIGIN, api.tokenOf(editor, WRITE))
    const refused = await call(CHAT_ORIGIN, null)
    const unknown = await call(
      'https://evil.example.com',
      api.tokenOf(editor, WRITE)
    )

    expect(done.statusCode).toBe(204)
    expect(done.headers['access-control-allow-origin']).toBe(CHAT_ORIGIN)
    expect(refused.statusCode).toBe(401)
    expect(refused.headers['access-control-allow-origin']).toBe(CHAT_ORIGIN)
    expect(unknown.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('keeps the read and the search to GET with the Authorization header', async () => {
    const { board } = await aBoard()

    for (const url of [`/api/boards/${board.id}/task`, '/api/search']) {
      const response = await preflight(CHAT_ORIGIN, url, 'GET', 'authorization')
      expect(response.headers['access-control-allow-methods']).toBe('GET')
      expect(response.headers['access-control-allow-headers']).toBe(
        'Authorization'
      )
    }
  })

  it('opens no other route of the task to the Chat origin', async () => {
    const { board, task } = await aBoard()
    const at = `/api/boards/${board.id}/tasks/${task.id}`

    for (const [url, method] of [
      [at, 'PATCH'],
      [at, 'DELETE'],
      [`${at}/complete`, 'POST'],
      ['/api/boards', 'GET']
    ] as const) {
      const response = await preflight(CHAT_ORIGIN, url, method)
      expect(response.headers['access-control-allow-origin']).toBeUndefined()
    }
  })

  it('opens the card to no origin when none is listed', async () => {
    const quiet = await startApp()
    try {
      const owner = aUser()
      const board = (
        await quiet.as(owner).post('/boards', { name: 'D', keyPrefix: 'DES' })
      ).json<Board>()
      const response = await quiet.inject({
        method: 'OPTIONS',
        url: `/api/boards/${board.id}/task/options`,
        headers: {
          origin: CHAT_ORIGIN,
          'access-control-request-method': 'GET'
        }
      })

      expect(response.headers['access-control-allow-origin']).toBeUndefined()
    } finally {
      await quiet.close()
    }
  })
})
