import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { aUser, startApp } from '../testing/app.ts'

const CHAT = 'https://chat.example.com'
const SPACE = 'https://space.example.com'
const EVIL = 'https://evil.example.com'
const ALLOW = 'access-control-allow-origin'

let api: Awaited<ReturnType<typeof startApp>>
let none: Awaited<ReturnType<typeof startApp>>
const owner = aUser()
let boardId = ''
let taskId = ''

beforeAll(async () => {
  api = await startApp({
    allowedOrigins: [CHAT],
    searchAllowedOrigins: [SPACE]
  })
  none = await startApp()
  boardId = (
    await api.as(owner).post('/boards', { name: 'Cors', keyPrefix: 'COR' })
  ).json<{ id: string }>().id
  taskId = (
    await api
      .as(owner)
      .post(`/boards/${boardId}/tasks`, { sectionId: null, title: 'One' })
  ).json<{ id: string }>().id
})

afterAll(async () => {
  await api.close()
  await none.close()
})

const authorized = (origin: string) => ({
  authorization: `Bearer ${api.tokenOf(owner)}`,
  origin
})

const preflight = (app: typeof api, url: string, origin: string) =>
  app.inject({
    method: 'OPTIONS',
    url,
    headers: {
      origin,
      'access-control-request-method': 'PUT',
      'access-control-request-headers': 'authorization,content-type'
    }
  })

describe('the allowed origins of the API', () => {
  it('lets a listed origin read a board, without credentials or a star', async () => {
    const response = await api.inject({
      method: 'GET',
      url: `/api/boards/${boardId}`,
      headers: authorized(CHAT)
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers[ALLOW]).toBe(CHAT)
    expect(response.headers.vary).toMatch(/origin/i)
    expect(response.headers['access-control-allow-credentials']).toBeUndefined()
  })

  it('lets a listed origin see the answer to a move', async () => {
    const response = await api.inject({
      method: 'POST',
      url: `/api/boards/${boardId}/tasks/${taskId}/move`,
      headers: authorized(CHAT),
      payload: { sectionId: null }
    })

    expect(response.headers[ALLOW]).toBe(CHAT)
  })

  it('lets a listed origin see the answer to an assignment', async () => {
    const response = await api.inject({
      method: 'PUT',
      url: `/api/boards/${boardId}/tasks/${taskId}/assignees`,
      headers: authorized(CHAT),
      payload: { userIds: [] }
    })

    expect(response.headers[ALLOW]).toBe(CHAT)
  })

  it('lets a listed origin read a refusal for a missing token', async () => {
    const response = await api.inject({
      method: 'GET',
      url: `/api/boards/${boardId}`,
      headers: { origin: CHAT }
    })

    expect(response.statusCode).toBe(401)
    expect(response.headers[ALLOW]).toBe(CHAT)
  })

  it('lets a listed origin read a not found', async () => {
    const response = await api.inject({
      method: 'GET',
      url: '/api/boards/00000000-0000-4000-8000-000000000000',
      headers: authorized(CHAT)
    })

    expect(response.statusCode).toBe(404)
    expect(response.headers[ALLOW]).toBe(CHAT)
  })

  it('lets a listed origin read a forbidden', async () => {
    const response = await api.inject({
      method: 'GET',
      url: `/api/boards/${boardId}`,
      headers: {
        authorization: `Bearer ${api.tokenOf(aUser())}`,
        origin: CHAT
      }
    })

    expect([403, 404]).toContain(response.statusCode)
    expect(response.headers[ALLOW]).toBe(CHAT)
  })

  it('answers the preflight of a listed origin without a token', async () => {
    const response = await preflight(
      api,
      `/api/boards/${boardId}/tasks/${taskId}/assignees`,
      CHAT
    )

    expect(response.statusCode).toBe(204)
    expect(response.headers[ALLOW]).toBe(CHAT)
    expect(response.headers['access-control-allow-credentials']).toBeUndefined()
    expect(response.headers['access-control-allow-methods']).toMatch(
      /GET.*POST.*PUT.*PATCH.*DELETE/
    )
    expect(response.headers['access-control-allow-headers']).toMatch(
      /Authorization.*Content-Type|Content-Type.*Authorization/i
    )
    expect(response.headers['access-control-max-age']).toBeDefined()
  })

  it('answers the preflight of any API path', async () => {
    const response = await preflight(api, '/api/projects', CHAT)

    expect(response.statusCode).toBe(204)
    expect(response.headers[ALLOW]).toBe(CHAT)
  })

  it('gives an origin that is not listed nothing, the route unchanged', async () => {
    const response = await api.inject({
      method: 'GET',
      url: `/api/boards/${boardId}`,
      headers: authorized(EVIL)
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers[ALLOW]).toBeUndefined()
  })

  it('answers the preflight of an origin that is not listed with no allow header', async () => {
    const response = await preflight(api, `/api/boards/${boardId}`, EVIL)

    expect(response.headers[ALLOW]).toBeUndefined()
    expect(response.headers['access-control-allow-methods']).toBeUndefined()
    expect(response.headers['access-control-allow-headers']).toBeUndefined()
  })

  it('allows no origin while the list is empty', async () => {
    const get = await none.inject({
      method: 'GET',
      url: '/api/boards',
      headers: {
        ...authorized(CHAT),
        authorization: `Bearer ${none.tokenOf(owner)}`
      }
    })
    const options = await preflight(none, '/api/boards', CHAT)

    expect(get.statusCode).toBe(200)
    expect(get.headers[ALLOW]).toBeUndefined()
    expect(options.headers[ALLOW]).toBeUndefined()
    expect(options.headers['access-control-allow-methods']).toBeUndefined()
  })

  it('answers the search to an origin of either list', async () => {
    const answer = (origin: string) =>
      api.inject({
        method: 'GET',
        url: '/api/search?q=xx',
        headers: { origin }
      })

    expect((await answer(CHAT)).headers[ALLOW]).toBe(CHAT)
    expect((await answer(SPACE)).headers[ALLOW]).toBe(SPACE)
    expect((await answer(EVIL)).headers[ALLOW]).toBeUndefined()
  })

  it('keeps an origin of the search list out of every other route', async () => {
    const get = await api.inject({
      method: 'GET',
      url: `/api/boards/${boardId}`,
      headers: authorized(SPACE)
    })
    const options = await preflight(api, `/api/boards/${boardId}`, SPACE)

    expect(get.headers[ALLOW]).toBeUndefined()
    expect(options.headers[ALLOW]).toBeUndefined()
    expect(options.headers['access-control-allow-methods']).toBeUndefined()
  })

  it('allows no origin outside the API', async () => {
    const response = await api.inject({
      method: 'GET',
      url: '/health/live',
      headers: { origin: CHAT }
    })

    expect(response.headers[ALLOW]).toBeUndefined()
  })
})
