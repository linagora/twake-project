import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi
} from 'vitest'

import { aBoard, aProject, aTask, fakeBoardsApi } from '@/testing/fakeBoardsApi'
import { findEmptyState } from '@/testing/emptyState'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderRoute } from '@/testing/renderWithProviders'

function boards() {
  const design = aBoard({ name: 'Design', keyPrefix: 'DES' })
  design.tasks = [
    aTask(null, { key: 'DES-1', title: 'New logo' }),
    aTask(null, { key: 'DES-2', title: 'Poster' })
  ]
  return { design, boardsApi: fakeBoardsApi([design]) }
}

describe('SearchScreen', () => {
  it('lists the tasks matching a search', async () => {
    const { boardsApi } = boards()
    renderRoute('/search?q=logo', { boardsApi })

    const results = within(
      await screen.findByRole('region', { name: 'Results for “logo”' })
    )
    expect(
      screen.getByRole('heading', { level: 1, name: 'Search' })
    ).toBeVisible()
    expect(
      results.getByRole('button', { name: /New logo/ })
    ).toBeInTheDocument()
    expect(screen.queryByText('Poster')).not.toBeInTheDocument()
    expect(boardsApi.search).toHaveBeenCalledWith('logo', {})
  })

  it('lists the boards or the tasks alone', async () => {
    const { boardsApi } = boards()
    renderRoute('/search?q=des&kind=boards', { boardsApi })

    expect(
      await screen.findByRole('region', { name: 'Boards' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Boards', pressed: true })
    ).toBeInTheDocument()
    expect(boardsApi.search).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Tasks' }))

    expect(
      await screen.findByRole('region', { name: 'Results for “des”' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Boards' })).toBe(null)
  })

  it('quotes a matching comment with its author, and opens the task on it', async () => {
    const { design, boardsApi } = boards()
    const poster = design.tasks[1]
    if (!poster) throw new Error('no poster')
    const olga = { userId: 'olga', email: 'olga@example.com', name: 'Olga' }
    boardsApi.comments.set(poster.id, [
      {
        id: 'c1',
        author: olga,
        body: 'Print it on recycled paper',
        createdAt: '2026-10-05T09:00:00Z',
        editedAt: null,
        reactions: []
      },
      {
        id: 'c2',
        author: olga,
        body: 'Done',
        createdAt: '2026-10-06T09:00:00Z',
        editedAt: null,
        reactions: []
      }
    ])
    boardsApi.search.mockResolvedValue([
      {
        ...poster,
        category: null,
        boardId: design.id,
        boardName: design.name,
        projectId: design.project.id,
        parentTitle: null,
        excerpt: null,
        match: {
          field: 'comment',
          text: 'Print it on recycled paper',
          commentId: 'c1',
          author: olga
        }
      }
    ])
    renderRoute('/search?q=recycled', { boardsApi })

    const row = await screen.findByRole('listitem', { name: /Poster/ })
    expect(row).toHaveTextContent(
      'Olga in a comment: Print it on recycled paper'
    )
    expect(
      [...row.querySelectorAll('mark')].map(mark => mark.textContent)
    ).toEqual(['recycled'])

    fireEvent.click(within(row).getByRole('button', { name: /Poster/ }))
    const panel = within(
      await screen.findByRole('dialog', { name: /^DES-2 Poster/ })
    )
    const linked = await panel.findByRole('listitem', { current: true })
    expect(linked).toHaveTextContent('Print it on recycled paper')
    expect(panel.getAllByRole('listitem', { current: false })).not.toHaveLength(
      0
    )
  })

  it('narrows the results to done tasks of one board, and keeps it on reload', async () => {
    const { design, boardsApi } = boards()
    const { unmount } = renderRoute('/search?q=design', { boardsApi })

    fireEvent.click(await screen.findByRole('button', { name: 'Done' }))
    await waitFor(() => {
      expect(boardsApi.search).toHaveBeenLastCalledWith('design', {
        status: 'done'
      })
    })
    fireEvent.click(screen.getByRole('button', { name: /Board(?!s)/ }))
    fireEvent.click(
      await screen.findByRole('menuitemradio', { name: 'Design' })
    )

    await waitFor(() => {
      expect(boardsApi.search).toHaveBeenLastCalledWith('design', {
        status: 'done',
        board: design.id
      })
    })
    expect(
      screen.queryByRole('region', { name: /Boards/ })
    ).not.toBeInTheDocument()
    unmount()

    renderRoute(`/search?q=design&status=done&board=${design.id}`, {
      boardsApi
    })
    expect(await screen.findByRole('button', { name: 'Done' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(
      await within(
        screen.getByRole('group', { name: 'Narrow the results' })
      ).findByText('Design')
    ).toBeVisible()
  })

  it('opens a result whose breadcrumb goes back to the same search', async () => {
    renderRoute('/search?q=logo', { boardsApi: boards().boardsApi })

    fireEvent.click(await screen.findByRole('button', { name: /New logo/ }))
    const panel = within(
      await screen.findByRole('dialog', { name: /^DES-1 New logo/ })
    )
    fireEvent.click(panel.getByRole('button', { name: 'Open as full page' }))

    expect(
      within(
        panel.getByRole('navigation', { name: 'Where the task is' })
      ).getByRole('link', { name: 'Search' })
    ).toHaveAttribute('href', '/search?q=logo')
  })

  it('highlights the part of each title that matches, inside a word too', async () => {
    renderRoute('/search?q=LOG', { boardsApi: boards().boardsApi })

    const link = await screen.findByRole('button', { name: /New logo/ })
    expect(
      [...link.querySelectorAll('mark')].map(mark => mark.textContent)
    ).toEqual(['log'])
  })

  it('quotes the matching part of the description, highlighted', async () => {
    const { design, boardsApi } = boards()
    boardsApi.search.mockResolvedValue([
      {
        ...aTask(null, { key: 'DES-2', title: 'Poster' }),
        category: null,
        boardId: design.id,
        boardName: design.name,
        projectId: design.project.id,
        parentTitle: null,
        excerpt: '…for the spring fair in Lyon',
        match: { field: 'description', text: '…for the spring fair in Lyon' }
      }
    ])
    renderRoute('/search?q=fair', { boardsApi })

    const row = await screen.findByRole('listitem', { name: /Poster/ })
    expect(row).toHaveTextContent('…for the spring fair in Lyon')
    expect(
      [...row.querySelectorAll('mark')].map(mark => mark.textContent)
    ).toEqual(['fair'])
  })

  it('keeps the searched words in the app bar, and in the palette it opens', async () => {
    renderRoute('/search?q=logo&kind=tasks', { boardsApi: boards().boardsApi })

    const button = within(await screen.findByRole('banner')).getByRole(
      'button',
      { name: 'Search' }
    )
    expect(button).toHaveTextContent('logo')
    fireEvent.click(button)

    const palette = within(
      await screen.findByRole('dialog', { name: 'Search' })
    )
    expect(palette.getByRole('combobox', { name: 'Search' })).toHaveValue(
      'logo'
    )
    expect(palette.getByRole('button', { name: 'Tasks' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('empties the app bar search when leaving the search', async () => {
    renderRoute('/search?q=logo', { boardsApi: boards().boardsApi })
    const button = within(await screen.findByRole('banner')).getByRole(
      'button',
      { name: 'Search' }
    )

    fireEvent.click(screen.getByRole('link', { name: 'Twake Project' }))

    await waitFor(() => {
      expect(button).not.toHaveTextContent('logo')
    })
  })

  it('asks for two characters at least, without searching', async () => {
    const { boardsApi } = boards()
    renderRoute('/search?q=a', { boardsApi })

    expect(
      await screen.findByText('Type at least 2 characters to search.')
    ).toBeVisible()
    expect(boardsApi.search).not.toHaveBeenCalled()
  })

  it('asks for as many characters as the settings say', async () => {
    window.SEARCH_MIN_LENGTH = '3'
    onTestFinished(() => {
      delete window.SEARCH_MIN_LENGTH
    })
    const { boardsApi } = boards()
    renderRoute('/search?q=ab', { boardsApi })

    expect(
      await screen.findByText('Type at least 3 characters to search.')
    ).toBeVisible()
    expect(boardsApi.search).not.toHaveBeenCalled()
  })

  it('says when nothing matches', async () => {
    renderRoute('/search?q=zebra', { boardsApi: boards().boardsApi })

    expect(await findEmptyState('No tasks match')).toHaveTextContent(
      'Try another word, or check the spelling.'
    )
    expect(
      screen.queryByRole('region', { name: 'Boards' })
    ).not.toBeInTheDocument()
  })

  it('says how many tasks it found', async () => {
    renderRoute('/search?q=logo', { boardsApi: boards().boardsApi })

    await waitFor(() => {
      expect(
        screen
          .getAllByRole('status')
          .map(status => status.textContent)
          .filter(Boolean)
      ).toEqual(['1 task found for “logo”'])
    })
  })

  it('says how many boards it found too', async () => {
    const design = aBoard({ name: 'Design', keyPrefix: 'DES' })
    design.tasks = [
      aTask(null, { key: 'DES-1', title: 'Design review' }),
      aTask(null, { key: 'DES-2', title: 'Design system' })
    ]
    renderRoute('/search?q=design', { boardsApi: fakeBoardsApi([design]) })

    await waitFor(() => {
      expect(
        screen
          .getAllByRole('status')
          .map(status => status.textContent)
          .filter(Boolean)
      ).toEqual(['2 tasks found for “design”. 1 board found'])
    })
  })

  it('lists the active boards whose name matches, ignoring case and accents', async () => {
    const launch = aBoard({
      name: 'Product lâunch',
      keyPrefix: 'PRO',
      project: aProject({ name: 'Marketing', managed: true })
    })
    const archived = aBoard({
      name: 'Old launch',
      keyPrefix: 'OLD',
      archived: true
    })
    renderRoute('/search?q=LAUNCH', {
      boardsApi: fakeBoardsApi([launch, archived])
    })

    const found = within(await screen.findByRole('region', { name: 'Boards' }))
    const row = found.getByRole('listitem', { name: 'Product lâunch' })
    expect(found.getAllByRole('listitem')).toHaveLength(1)
    expect(row).toHaveTextContent('PRO')
    expect(row).toHaveTextContent('Space')
    expect(
      [...row.querySelectorAll('mark')].map(mark => mark.textContent)
    ).toEqual(['lâunch'])
    expect(
      within(row).getByRole('link', { name: 'Product lâunch' })
    ).toHaveAttribute('href', `/boards/${launch.id}`)
  })

  it('matches a board by its key prefix', async () => {
    renderRoute('/search?q=mkt', {
      boardsApi: fakeBoardsApi([
        aBoard({ name: 'Marketing', keyPrefix: 'MKT' }),
        aBoard({ name: 'Other', keyPrefix: 'AMKT' })
      ])
    })

    const found = within(await screen.findByRole('region', { name: 'Boards' }))
    expect(found.getAllByRole('listitem')).toHaveLength(1)
    expect(
      found.getByRole('listitem', { name: 'Marketing' })
    ).toBeInTheDocument()
  })

  it('shows five matching boards, and the others on demand', async () => {
    const many = Array.from({ length: 7 }, (_, index) =>
      aBoard({
        name: `Launch ${String(index + 1)}`,
        keyPrefix: `L${String(index)}`
      })
    )
    renderRoute('/search?q=launch', { boardsApi: fakeBoardsApi(many) })

    const found = within(await screen.findByRole('region', { name: 'Boards' }))
    expect(found.getAllByRole('listitem')).toHaveLength(5)

    fireEvent.click(screen.getByRole('button', { name: 'Show all 7 boards' }))

    expect(found.getAllByRole('listitem')).toHaveLength(7)
    expect(
      screen.queryByRole('button', { name: /Show all/ })
    ).not.toBeInTheDocument()
  })
})

describe('search palette', () => {
  async function type(text: string) {
    fireEvent.click(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Search'
      })
    )
    const field = await screen.findByRole('combobox', { name: 'Search' })
    fireEvent.change(field, { target: { value: text } })
    return field
  }

  it('opens over the page with Ctrl K, even from a field, and closes with it', async () => {
    const { router } = renderRoute('/today', {
      boardsApi: boards().boardsApi
    })
    await screen.findByRole('banner')

    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    const field = await screen.findByRole('combobox', { name: 'Search' })
    expect(field).toHaveFocus()
    expect(router.state.location.pathname).toBe('/today')

    fireEvent.keyDown(field, { key: 'k', ctrlKey: true })
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Search' })).toBe(null)
    })

    fireEvent.keyDown(document.body, { key: 'K', metaKey: true })
    expect(
      await screen.findByRole('dialog', { name: 'Search' })
    ).toBeInTheDocument()
  })

  it('shows the shortcut in the app bar', async () => {
    renderRoute('/', { boardsApi: boards().boardsApi })

    const button = within(await screen.findByRole('banner')).getByRole(
      'button',
      { name: 'Search' }
    )
    expect(button).toHaveTextContent('Ctrl K')
    expect(button).toHaveAttribute('aria-keyshortcuts', 'Control+K Meta+K')
  })

  it('groups the boards, the tasks and the actions, then the full results', async () => {
    const { boardsApi } = boards()
    renderRoute('/', { boardsApi })

    const field = await type('des')
    const list = await screen.findByRole('listbox')

    await waitFor(() => {
      expect(
        within(list)
          .getAllByRole('option')
          .map(option => option.textContent)
      ).toEqual([
        // The board's name, its key, then its project.
        'DesignDESDesign',
        'New logoDES-1Design',
        'PosterDES-2Design',
        'Create task “des”',
        'See all results'
      ])
    })
    expect(
      [...list.querySelectorAll('[role="presentation"]')].map(
        heading => heading.textContent
      )
    ).toEqual(['Boards', 'Tasks', 'Actions'])
    expect(field).toHaveAttribute('aria-expanded', 'true')
    expect(within(list).getAllByRole('option')[0]).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(boardsApi.search).toHaveBeenCalledWith('des', { status: 'open' })
  })

  it('opens the task picked with the arrows and Enter, and closes', async () => {
    const { boardsApi, design } = boards()
    const { router } = renderRoute('/', { boardsApi })

    const field = await type('logo')
    const option = await screen.findByRole('option', { name: /New logo/ })
    fireEvent.keyDown(field, { key: 'ArrowDown' })
    await waitFor(() => {
      expect(option).toHaveAttribute('aria-selected', 'false')
    })
    fireEvent.keyDown(field, { key: 'ArrowUp' })
    expect(option).toHaveAttribute('aria-selected', 'true')
    fireEvent.submit(screen.getByRole('search'))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(`/boards/${design.id}`)
    })
    expect(router.state.location.search).toBe('?task=DES-1')
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Search' })).toBe(null)
    })
  })

  it('opens the full results with the same filters', async () => {
    const { boardsApi } = boards()
    const { router } = renderRoute('/', { boardsApi })

    await type('logo')
    const palette = within(screen.getByRole('dialog', { name: 'Search' }))
    fireEvent.click(palette.getByRole('button', { name: 'Tasks' }))
    fireEvent.click(palette.getByRole('button', { name: 'Include done' }))
    fireEvent.click(
      await palette.findByRole('option', { name: 'See all results' })
    )

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/search')
    })
    expect(router.state.location.search).toBe('?q=logo&kind=tasks')
    expect(
      await screen.findByRole('region', { name: 'Results for “logo”' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tasks' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('creates a task named by the search', async () => {
    renderRoute('/', { boardsApi: boards().boardsApi })

    await type('Call the printer')
    fireEvent.click(
      await screen.findByRole('option', {
        name: 'Create task “Call the printer”'
      })
    )

    const dialog = within(
      await screen.findByRole('dialog', { name: 'Create a task' })
    )
    expect(dialog.getByRole('textbox', { name: 'Task title' })).toHaveValue(
      'Call the printer'
    )
  })

  it('goes to a page named by the search', async () => {
    renderRoute('/', { boardsApi: boards().boardsApi })

    await type('tod')

    expect(
      await screen.findByRole('option', { name: 'Go to Today' })
    ).toHaveAttribute('href', '/today')
  })

  it('says when there is too little typed, or nothing found', async () => {
    renderRoute('/', { boardsApi: boards().boardsApi })

    const field = await type('d')
    expect(
      await screen.findByText('Type at least 2 characters to search.')
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Tasks' }))
    fireEvent.change(field, { target: { value: 'zebra' } })
    expect(await screen.findByText('No results')).toBeInTheDocument()

    fireEvent.keyDown(field, { key: 'Escape' })
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Search' })).toBe(null)
    })
  })

  it('says why a task answers when its title does not', async () => {
    const { design, boardsApi } = boards()
    boardsApi.search.mockResolvedValue([
      {
        ...aTask(null, { key: 'DES-2', title: 'Poster' }),
        category: null,
        boardId: design.id,
        boardName: design.name,
        projectId: design.project.id,
        parentTitle: null,
        excerpt: '…for the spring fair in Lyon',
        match: { field: 'description', text: '…for the spring fair in Lyon' }
      }
    ])
    renderRoute('/', { boardsApi })

    await type('fair')
    const option = await screen.findByRole('option', { name: /Poster/ })

    expect(option).toHaveTextContent(
      'PosterDescription: …for the spring fair in LyonDES-2Design'
    )
  })

  it('says which comment a task answers by, and links to it', async () => {
    const { design, boardsApi } = boards()
    const olga = { userId: 'olga', email: 'olga@example.com', name: 'Olga' }
    boardsApi.search.mockResolvedValue([
      {
        ...aTask(null, { key: 'DES-2', title: 'Poster' }),
        category: null,
        boardId: design.id,
        boardName: design.name,
        projectId: design.project.id,
        parentTitle: null,
        excerpt: null,
        match: {
          field: 'comment',
          text: 'Print it on recycled paper',
          commentId: 'c1',
          author: olga
        }
      }
    ])
    renderRoute('/', { boardsApi })

    await type('recycled')
    const option = await screen.findByRole('option', { name: /Poster/ })

    expect(option).toHaveTextContent(
      'PosterOlga in a comment: Print it on recycled paperDES-2Design'
    )
    expect(option).toHaveAttribute(
      'href',
      `/boards/${design.id}?task=DES-2&comment=c1`
    )
  })

  it('finds a board by its key prefix, shown beside its name', async () => {
    const marketing = aBoard({ name: 'Marketing', keyPrefix: 'MKT' })
    renderRoute('/', { boardsApi: fakeBoardsApi([marketing]) })

    await type('mkt')
    const option = await screen.findByRole('option', { name: /^Marketing/ })
    expect(
      [...option.querySelectorAll('mark')].map(mark => mark.textContent)
    ).toEqual(['MKT'])
  })
})

describe('search on a phone', () => {
  beforeEach(() => {
    phoneScreen()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('takes the place of the top bar, and gives it back on leaving', async () => {
    const { router } = renderRoute('/today', {
      boardsApi: boards().boardsApi
    })

    expect(
      await screen.findAllByRole('button', { name: 'Create task' })
    ).not.toHaveLength(0)
    fireEvent.click(await screen.findByRole('button', { name: 'Search' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/search')
    })
    const field = within(screen.getByRole('search')).getByRole('searchbox', {
      name: 'Search'
    })
    expect(field).toHaveFocus()
    expect(screen.queryByText('Twake Project')).toBe(null)
    expect(screen.queryByRole('button', { name: 'Main menu' })).toBe(null)
    expect(screen.queryByRole('button', { name: 'Create task' })).toBe(null)

    fireEvent.change(field, { target: { value: 'logo' } })
    expect(
      await screen.findByRole('region', { name: 'Results for “logo”' })
    ).toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=logo')

    fireEvent.click(screen.getByRole('button', { name: 'Close search' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/today')
    })
    expect(
      await screen.findByRole('button', { name: 'Main menu' })
    ).toBeInTheDocument()
  })
})
