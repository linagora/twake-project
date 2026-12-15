import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest'
import { createDb } from '../../infra/db.ts'
import { aUser, startApp, type TestUser } from '../../testing/app.ts'
import { keepSettings } from './events.ts'

const { sql, db } = createDb(inject('databaseUrl'))
let api: Awaited<ReturnType<typeof startApp>>

beforeAll(async () => {
  api = await startApp()
})

afterAll(async () => {
  await api.close()
  await sql.end()
})

const settingsOf = async (user: TestUser) =>
  (await api.as(user).get('/settings')).json<unknown>()

describe('GET /settings', () => {
  it("answers with the person's settings", async () => {
    const user = aUser()
    await db.transaction(tx =>
      keepSettings(tx, 1, {
        email: user.email.toLowerCase(),
        language: 'fr',
        timezone: 'Europe/Paris',
        theme: 'dark',
        avatar: 'https://avatars.example.com/a.png',
        display_name: 'Alice M.'
      })
    )

    expect(await settingsOf(user)).toEqual({
      language: 'fr',
      timezone: 'Europe/Paris',
      theme: 'dark',
      avatar: 'https://avatars.example.com/a.png',
      name: 'Alice M.'
    })
  })

  it('follows the system theme for someone who never chose one', async () => {
    expect(await settingsOf(aUser())).toEqual({
      language: null,
      timezone: null,
      theme: 'auto',
      avatar: null,
      name: null
    })
  })
})

describe('/settings/general', () => {
  const generalOf = async (user: TestUser) =>
    (await api.as(user).get('/settings/general')).json<unknown>()

  it('starts the weeks on Monday for someone who never chose', async () => {
    expect(await generalOf(aUser())).toEqual({ firstDay: 1 })
  })

  it('keeps the first day of the week for every device of the person', async () => {
    const user = aUser()

    const kept = await api.as(user).put('/settings/general', { firstDay: 6 })

    expect(kept.json()).toEqual({ firstDay: 6 })
    expect(await generalOf(user)).toEqual({ firstDay: 6 })
    expect(await generalOf(aUser())).toEqual({ firstDay: 1 })
  })

  it('refuses a day the settings do not offer', async () => {
    const response = await api
      .as(aUser())
      .put('/settings/general', { firstDay: 3 })

    expect(response.statusCode).toBe(400)
  })
})
