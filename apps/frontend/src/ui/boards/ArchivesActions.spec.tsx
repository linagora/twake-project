import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { aBoard, fakeBoardsApi } from '@/testing/fakeBoardsApi'
import { findEmptyState } from '@/testing/emptyState'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderRoute } from '@/testing/renderWithProviders'

afterEach(() => {
  vi.unstubAllGlobals()
})

const archivedBoards = () => [
  aBoard({ name: 'Old plans', keyPrefix: 'OLD', archived: true }),
  aBoard({ name: 'Q3', keyPrefix: 'QTR', archived: true }),
  aBoard({ name: 'Shared', keyPrefix: 'SHA', archived: true, role: 'editor' }),
  aBoard({ name: 'Design', keyPrefix: 'DES' })
]

describe('Archives', () => {
  it('starts its breadcrumb from All boards', async () => {
    const { router } = renderRoute('/archives', {
      boardsApi: fakeBoardsApi(archivedBoards())
    })

    const crumbs = within(
      await screen.findByRole('navigation', { name: 'Where the page is' })
    )
    expect(
      crumbs.getByRole('heading', { level: 1, name: 'Archives' })
    ).toBeVisible()
    fireEvent.click(crumbs.getByRole('link', { name: 'All boards' }))
    expect(router.state.location.pathname).toBe('/boards')
  })

  it('restores every archived board the person administers, once confirmed', async () => {
    const boards = archivedBoards()
    const boardsApi = fakeBoardsApi(boards)
    renderRoute('/archives', { boardsApi })

    fireEvent.click(await screen.findByRole('button', { name: 'Restore all' }))
    const dialog = within(
      await screen.findByRole('dialog', { name: 'Restore all boards?' })
    )
    expect(
      dialog.getByText('The 2 archived boards go back to Boards.')
    ).toBeVisible()
    fireEvent.click(dialog.getByRole('button', { name: 'Restore all' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull()
    })
    expect(boardsApi.setBoardArchived.mock.calls.sort()).toEqual(
      [
        [boards[0]?.id, false],
        [boards[1]?.id, false]
      ].sort()
    )
    expect(
      within(screen.getByRole('list', { name: 'Archives' })).getByRole(
        'listitem',
        { name: 'Shared' }
      )
    ).toBeVisible()
  })

  it('moves every archived board the person administers to the Bin, once confirmed', async () => {
    const boards = archivedBoards()
    const boardsApi = fakeBoardsApi(boards)
    renderRoute('/archives', { boardsApi })

    fireEvent.click(
      await screen.findByRole('button', { name: 'Move all to bin' })
    )
    const dialog = within(
      await screen.findByRole('dialog', {
        name: 'Move all archived boards to the bin?'
      })
    )
    fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }))
    expect(boardsApi.deleteBoard).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Move all to bin' }))
    fireEvent.click(
      within(
        await screen.findByRole('dialog', {
          name: 'Move all archived boards to the bin?'
        })
      ).getByRole('button', { name: 'Move all to bin' })
    )

    await waitFor(() => {
      expect(boardsApi.deleteBoard).toHaveBeenCalledTimes(2)
    })
    expect(boardsApi.deleteBoard).toHaveBeenCalledWith(boards[0]?.id)
    expect(boardsApi.deleteBoard).toHaveBeenCalledWith(boards[1]?.id)
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Move all to bin' })
      ).toBeNull()
    })
  })

  it('lists the boards as rows, the ones the person administers to pick', async () => {
    renderRoute('/archives', { boardsApi: fakeBoardsApi(archivedBoards()) })

    const archived = within(
      await screen.findByRole('list', { name: 'Archives' })
    )
    const row = within(archived.getByRole('listitem', { name: 'Old plans' }))
    expect(row.getByRole('link', { name: 'Old plans' })).toBeVisible()
    expect(row.getByText('No open tasks')).toBeVisible()
    expect(
      row.getByRole('checkbox', { name: 'Select Old plans' })
    ).toBeInTheDocument()
    expect(
      within(archived.getByRole('listitem', { name: 'Shared' })).queryByRole(
        'checkbox'
      )
    ).toBeNull()
  })

  it('restores the picked boards from the selection bar', async () => {
    const boards = archivedBoards()
    const boardsApi = fakeBoardsApi(boards)
    renderRoute('/archives', { boardsApi })

    fireEvent.click(
      await screen.findByRole('checkbox', { name: 'Select Old plans' })
    )
    const bar = within(
      await screen.findByRole('toolbar', { name: 'Selected boards' })
    )
    expect(bar.getByRole('status')).toHaveTextContent('1 selected')
    fireEvent.click(bar.getByRole('button', { name: 'Restore' }))

    expect(await screen.findByText('1 board is back in Boards')).toBeVisible()
    expect(boardsApi.setBoardArchived).toHaveBeenCalledWith(
      boards[0]?.id,
      false
    )
    expect(boardsApi.setBoardArchived).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('toolbar')).toBeNull()
  })

  it('moves the picked boards to the bin, once confirmed', async () => {
    const boards = archivedBoards()
    const boardsApi = fakeBoardsApi(boards)
    renderRoute('/archives', { boardsApi })

    fireEvent.click(
      await screen.findByRole('checkbox', { name: 'Select Old plans' })
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Q3' }))
    fireEvent.click(
      within(
        await screen.findByRole('toolbar', { name: 'Selected boards' })
      ).getByRole('button', { name: 'Move to bin' })
    )
    fireEvent.click(
      within(
        await screen.findByRole('dialog', {
          name: 'Move 2 boards to the bin?'
        })
      ).getByRole('button', { name: 'Move to bin' })
    )

    await waitFor(() => {
      expect(boardsApi.deleteBoard).toHaveBeenCalledTimes(2)
    })
    expect(boardsApi.deleteBoard).toHaveBeenCalledWith(boards[0]?.id)
    expect(boardsApi.deleteBoard).toHaveBeenCalledWith(boards[1]?.id)
  })

  it('restores or deletes one board from its menu, on a phone', async () => {
    phoneScreen()
    const boards = archivedBoards()
    const boardsApi = fakeBoardsApi(boards)
    renderRoute('/archives', { boardsApi })

    fireEvent.click(
      await screen.findByRole('button', { name: 'Options for Old plans' })
    )
    expect(
      screen.getByRole('menuitem', { name: 'Restore' })
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))
    fireEvent.click(
      within(
        await screen.findByRole('dialog', { name: 'Delete “Old plans”?' })
      ).getByRole('button', { name: 'Delete' })
    )

    await waitFor(() => {
      expect(boardsApi.deleteBoard).toHaveBeenCalledWith(boards[0]?.id)
    })
    await waitFor(() => {
      expect(
        within(screen.getByRole('list', { name: 'Archives' })).queryByRole(
          'listitem',
          { name: 'Old plans' }
        )
      ).toBeNull()
    })
  })

  it('says when no board is archived, with no bulk action', async () => {
    renderRoute('/archives', {
      boardsApi: fakeBoardsApi([aBoard({ name: 'Design' })])
    })

    await findEmptyState('No archived boards')
    expect(screen.queryByRole('button', { name: 'Restore all' })).toBeNull()
  })
})
