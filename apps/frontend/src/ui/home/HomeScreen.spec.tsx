import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  aBoard,
  aNotification,
  aTask,
  fakeBoardsApi
} from '@/testing/fakeBoardsApi'
import { renderRoute } from '@/testing/renderWithProviders'
import { localToday } from '@/ui/boards/dueLabel'

const day = (offset: number) => {
  const date = new Date(`${localToday()}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}

const me = { userId: 'me', email: 'me@example.com', name: null }

function home() {
  const board = aBoard({ name: 'Launch plan' })
  board.tasks.push(
    aTask(null, {
      key: 'LCH-1',
      title: 'Press release',
      dueDate: day(-2),
      assignees: [me]
    }),
    aTask(null, {
      key: 'LCH-2',
      title: 'Go / no-go',
      dueDate: day(0),
      assignees: [me]
    }),
    aTask(null, { key: 'LCH-3', title: 'Brief', assignees: [me] }),
    aTask(null, { key: 'LCH-4', title: 'Not mine', dueDate: day(0) })
  )
  return fakeBoardsApi([board])
}

describe('HomeScreen', () => {
  it('greets the person and counts their tasks, each opening its page', async () => {
    renderRoute('/', { boardsApi: home() })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hello, Alice' })
    ).toBeVisible()
    const counts = within(
      screen.getByRole('list', { name: 'Your tasks at a glance' })
    )
    expect(
      await counts.findByRole('link', { name: /^Assigned to you\s*3$/ })
    ).toHaveAttribute('href', '/mine')
    expect(
      counts.getByRole('link', { name: /^Due today\s*1$/ })
    ).toHaveAttribute('href', '/today')
    expect(counts.getByRole('link', { name: /^Overdue\s*1$/ })).toBeVisible()
  })

  it('lists the person’s next tasks, the soonest due first and undated last', async () => {
    renderRoute('/', { boardsApi: home() })

    const next = within(
      await screen.findByRole('region', { name: 'Up next for you' })
    )
    expect(
      (await next.findAllByRole('listitem')).map(row =>
        row.getAttribute('aria-label')
      )
    ).toEqual(['LCH-1 Press release', 'LCH-2 Go / no-go', 'LCH-3 Brief'])
  })

  it('shows who did each recent thing in a 32 px avatar', async () => {
    const boardsApi = home()
    boardsApi.notifications.push(
      aNotification({
        actor: { userId: 'u-bob', email: 'bob@example.com', name: 'Bob Durand' }
      })
    )
    renderRoute('/', { boardsApi })

    const activity = within(
      await screen.findByRole('region', { name: 'Recent activity' })
    )
    expect(await activity.findByText('BD')).toHaveStyle({ width: '32px' })
  })

  it('opens the app, first in the sidebar, where the old Home address leads', async () => {
    const { router } = renderRoute('/home', { boardsApi: home() })

    const nav = within(await screen.findByRole('list', { name: 'Main menu' }))
    expect(nav.getAllByRole('link')[0]).toBe(
      await nav.findByRole('link', { name: 'Home', current: 'page' })
    )
    expect(router.state.location.pathname).toBe('/')
  })
})
