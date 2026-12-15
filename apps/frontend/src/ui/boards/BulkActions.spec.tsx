import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'

import type { Board } from '@/domain/board'
import { aBoard, aTask, fakeBoardsApi } from '@/testing/fakeBoardsApi'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderRoute } from '@/testing/renderWithProviders'

function threeTasks(overrides: Partial<Board> = {}) {
  const board = aBoard(overrides)
  const [todo = null, , done = null] = board.sections
  board.tasks = ['Logo', 'Colors', 'Fonts'].map((title, index) =>
    aTask(todo, { key: `DES-${String(index + 1)}`, title })
  )
  const boardsApi = fakeBoardsApi([board])
  renderRoute(`/boards/${board.id}`, { boardsApi })
  return { board, boardsApi, done }
}

async function pick(...keys: string[]) {
  for (const key of keys) {
    fireEvent.click(
      await screen.findByRole('checkbox', { name: `Select ${key}` })
    )
  }
  return within(await screen.findByRole('toolbar', { name: 'Selected tasks' }))
}

// Below 1440px the last actions wait in a menu.
async function moreAction(name: string): Promise<void> {
  fireEvent.click(screen.getByRole('button', { name: 'More actions' }))
  fireEvent.click(await screen.findByRole('menuitem', { name }))
}

describe('changing several tasks at once', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('moves the picked tasks, and puts them back on undo', async () => {
    const { board, boardsApi, done } = threeTasks()
    const bar = await pick('DES-1', 'DES-2', 'DES-3')
    expect(bar.getByRole('status')).toHaveTextContent('3 selected')

    fireEvent.click(bar.getByRole('button', { name: 'Move to' }))
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Done' }))

    expect(await screen.findByText('3 tasks updated')).toBeVisible()
    expect(boardsApi.changeTasks).toHaveBeenCalledWith(
      board.id,
      board.tasks.map(task => task.id),
      { kind: 'move', sectionId: done?.id }
    )
    expect(screen.queryByRole('toolbar')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(() => {
      expect(boardsApi.changeTasks).toHaveBeenLastCalledWith(
        board.id,
        board.tasks.map(task => task.id),
        { kind: 'move', sectionId: board.sections[0]?.id }
      )
    })
  })

  it('picks a run of tasks with Shift, and Escape lets them go', async () => {
    threeTasks()
    fireEvent.click(
      await screen.findByRole('checkbox', { name: 'Select DES-1' })
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select DES-3' }), {
      shiftKey: true
    })

    const bar = within(screen.getByRole('toolbar', { name: 'Selected tasks' }))
    expect(bar.getByRole('status')).toHaveTextContent('3 selected')
    expect(screen.getByRole('checkbox', { name: 'Select DES-2' })).toBeChecked()

    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => {
      expect(screen.queryByRole('toolbar')).toBeNull()
    })
  })

  it('lets the tasks go on Escape from a focused task checkbox', async () => {
    threeTasks()
    await pick('DES-1')
    const box = screen.getByRole('checkbox', { name: 'Select DES-1' })
    box.focus()

    fireEvent.keyDown(box, { key: 'Escape' })

    await waitFor(() => {
      expect(screen.queryByRole('toolbar')).toBeNull()
    })
  })

  it('keeps the tasks picked on Escape in a field inside a shadow root', async () => {
    threeTasks()
    await pick('DES-1')
    const host = document.body.appendChild(document.createElement('div'))
    const field = host
      .attachShadow({ mode: 'open' })
      .appendChild(document.createElement('textarea'))
    onTestFinished(() => {
      host.remove()
    })

    fireEvent.keyDown(field, { key: 'Escape', composed: true })

    expect(
      screen.getByRole('toolbar', { name: 'Selected tasks' })
    ).toBeVisible()
  })

  it('keeps the tasks it could not change picked, and says how many', async () => {
    const { board, boardsApi } = threeTasks()
    const [, colors] = board.tasks
    boardsApi.archiveTask.mockImplementation((_boardId, taskId) =>
      taskId === colors?.id
        ? Promise.reject(new Error('gone'))
        : Promise.resolve()
    )
    await pick('DES-1', 'DES-2', 'DES-3')

    await moreAction('Archive')

    expect(
      await screen.findByText('2 of 3 tasks updated. 1 could not be changed.')
    ).toBeVisible()
    const left = within(screen.getByRole('toolbar', { name: 'Selected tasks' }))
    expect(left.getByRole('status')).toHaveTextContent('1 selected')
  })

  it('asks before deleting the picked tasks', async () => {
    const { boardsApi } = threeTasks()
    await pick('DES-1', 'DES-2')

    await moreAction('Delete')
    const dialog = within(
      await screen.findByRole('dialog', { name: 'Delete 2 tasks?' })
    )
    expect(
      dialog.getByText('They stay in the trash for 30 days.')
    ).toBeVisible()
    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }))

    expect(await screen.findByText('2 tasks deleted')).toBeVisible()
    expect(boardsApi.trashTask).toHaveBeenCalledTimes(2)
  })

  it('shows the bar in the board header, in place of its toolbar', async () => {
    threeTasks()
    await pick('DES-1')

    const header = screen.getByTestId('board-hero')
    expect(
      within(header).getByRole('toolbar', { name: 'Selected tasks' })
    ).toBeVisible()
    expect(
      header.querySelector('[data-replaced-by-selection]')
    ).toContainElement(screen.getByTestId('board-hero-numbers'))
  })

  it('docks the bar with four actions on a phone, Delete last in Others', async () => {
    phoneScreen()
    // twake-mui's bottom sheet measures itself.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = () => undefined
        unobserve = () => undefined
        disconnect = () => undefined
      }
    )
    threeTasks()
    const bar = await pick('DES-1', 'DES-2')

    expect(bar.getByText('2')).toBeVisible()
    expect(
      bar.getAllByRole('button').map(button => button.textContent)
    ).toEqual(['', 'Move to', 'Assign', 'Labels', 'Others'])

    const others = bar.getByRole('button', { name: 'Others' })
    expect(others).toHaveAttribute('aria-haspopup', 'menu')
    expect(others).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(others)
    expect(others).toHaveAttribute('aria-expanded', 'true')
    const items = await screen.findAllByRole('button', {
      name: /Due date|Priority|Archive|Delete/
    })
    expect(items.map(item => item.textContent)).toEqual([
      'Due date…',
      'Priority',
      'Archive',
      'Delete'
    ])
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(
      await screen.findByRole('dialog', { name: 'Delete 2 tasks?' })
    ).toBeVisible()
  })

  it('announces how many tasks are picked', async () => {
    threeTasks()
    const bar = await pick('DES-1', 'DES-2')
    expect(bar.getByRole('status')).toHaveTextContent('2 selected')

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select DES-3' }))

    expect(bar.getByRole('status')).toHaveTextContent('3 selected')
  })

  it('tells which actions open a popup, and whether it is open', async () => {
    threeTasks()
    const bar = await pick('DES-1')
    const moveTo = bar.getByRole('button', { name: 'Move to' })
    const more = bar.getByRole('button', { name: 'More actions' })
    expect(moveTo).toHaveAttribute('aria-haspopup', 'menu')
    expect(moveTo).toHaveAttribute('aria-expanded', 'false')
    expect(bar.getByRole('button', { name: 'Assign' })).toHaveAttribute(
      'aria-haspopup',
      'dialog'
    )
    expect(more).toHaveAttribute('aria-haspopup', 'menu')
    expect(more).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(moveTo)
    expect(moveTo).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(await screen.findByRole('menu'), { key: 'Escape' })
    await waitFor(() => {
      expect(moveTo).toHaveAttribute('aria-expanded', 'false')
    })

    fireEvent.click(more)
    expect(more).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Archive' }), {
      key: 'Escape'
    })
    await waitFor(() => {
      expect(more).toHaveAttribute('aria-expanded', 'false')
    })

    fireEvent.click(more)
    fireEvent.click(screen.getByRole('menuitem', { name: 'Priority' }))
    expect(more).toHaveAttribute('aria-expanded', 'false')
  })

  it('offers no picking to viewers', async () => {
    threeTasks({ role: 'viewer' })
    await screen.findByRole('button', { name: 'Logo' })
    expect(screen.queryByRole('checkbox', { name: 'Select DES-1' })).toBeNull()
  })
})
