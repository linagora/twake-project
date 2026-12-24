import type { TwakeBarProps } from '@linagora/twake-bar'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { aBoard, aNotification, fakeBoardsApi } from '@/testing/fakeBoardsApi'
import { fakeSession, fakeUser } from '@/testing/fakeSession'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderRoute } from '@/testing/renderWithProviders'

const platform = vi.hoisted(() => ({
  instance: {} as { public_name?: string }
}))
const createSdk = vi.hoisted(() =>
  vi.fn(() => ({
    status: 'ready',
    getInstance: () => Promise.resolve(platform.instance)
  }))
)
vi.mock('@linagora/twake-sdk', () => ({ createSdk }))

// The bar is tested in its own package: only its wiring matters here
vi.mock('@linagora/twake-bar', () => ({
  SdkProvider: ({ children }: { children: ReactNode }): ReactNode => children,
  TwakeBar: ({ app, slots, onLogOut, phone }: TwakeBarProps): ReactElement => (
    <header role="banner">
      {app.name}
      {slots?.search}
      {slots?.right}
      <button onClick={onLogOut}>Log out</button>
      {phone && <a href={phone.url}>Calls</a>}
    </header>
  )
}))

describe('AppShell', () => {
  beforeEach(() => {
    createSdk.mockClear()
    platform.instance = {}
  })
  afterEach(() => {
    delete window.TWAKE_PHONE_URL
  })

  it('greets the person by their platform profile name when the SSO gives none', async () => {
    platform.instance = { public_name: 'Khaled Ferjani' }
    const session = fakeSession(() =>
      Promise.resolve({ ...fakeUser('id-token'), name: null })
    )
    renderRoute('/', { session, boardsApi: fakeBoardsApi() })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hello, Khaled' })
    ).toBeVisible()
  })

  it.each(['/', '/boards/board-1'])(
    'shows the platform bar with the search, the quick add in the sidebar, and signs out from it on %s',
    async path => {
      const session = fakeSession(() => Promise.resolve(fakeUser('id-token')))
      const board = { ...aBoard(), id: 'board-1' }
      renderRoute(path, { session, boardsApi: fakeBoardsApi([board]) })

      const bar = within(await screen.findByRole('banner'))
      expect(bar.getByText('Twake Project')).toBeInTheDocument()
      expect(bar.getByRole('button', { name: 'Search' })).toBeInTheDocument()
      expect(bar.queryByRole('button', { name: 'Create task' })).toBe(null)
      expect(
        within(screen.getByRole('complementary')).getByRole('button', {
          name: 'Create task'
        })
      ).toBeInTheDocument()
      expect(createSdk).toHaveBeenCalledWith({
        platformURL: 'https://alice.twake.test',
        idToken: 'id-token'
      })
      fireEvent.click(bar.getByRole('button', { name: 'Log out' }))

      expect(session.signOut).toHaveBeenCalled()
    }
  )

  it('takes the calls of TWAKE_PHONE_URL in the platform bar, and none without it', async () => {
    const session = (): ReturnType<typeof fakeSession> =>
      fakeSession(() => Promise.resolve(fakeUser('id-token')))
    const { unmount } = renderRoute('/', {
      session: session(),
      boardsApi: fakeBoardsApi()
    })
    await screen.findByRole('button', { name: 'Log out' })
    expect(screen.queryByRole('link', { name: 'Calls' })).toBe(null)
    unmount()

    window.TWAKE_PHONE_URL = 'https://phone.example.com'
    renderRoute('/', { session: session(), boardsApi: fakeBoardsApi() })
    expect(await screen.findByRole('link', { name: 'Calls' })).toHaveAttribute(
      'href',
      'https://phone.example.com'
    )
  })

  it.each(['/', '/boards/board-1'])(
    'keeps its own header, with the account menu, when the SSO did not name the platform, on %s',
    async path => {
      const session = fakeSession()
      const board = { ...aBoard(), id: 'board-1' }
      renderRoute(path, { session, boardsApi: fakeBoardsApi([board]) })

      const header = within(await screen.findByRole('banner'))
      fireEvent.click(header.getByRole('button', { name: 'Alice Martin' }))
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Sign out' }))

      expect(session.signOut).toHaveBeenCalled()
      expect(createSdk).not.toHaveBeenCalled()
    }
  )

  it.each(['/', '/boards/board-1'])(
    'starts %s with a link that skips to the content without changing the address',
    async path => {
      const board = { ...aBoard(), id: 'board-1' }
      const { router } = renderRoute(path, {
        boardsApi: fakeBoardsApi([board])
      })

      const skip = await screen.findByRole('link', { name: 'Skip to content' })
      expect(document.body.querySelector('a[href], button, input')).toBe(skip)
      fireEvent.click(skip)

      expect(document.activeElement).toBe(document.getElementById('content'))
      expect(router.state.location.pathname).toBe(path)
      expect(router.state.location.hash).toBe('')
    }
  )

  it('shows the name and picture the person chose in Twake Workplace', async () => {
    const boardsApi = fakeBoardsApi()
    boardsApi.settings.mockResolvedValue({
      language: null,
      timezone: null,
      theme: 'auto',
      avatar: 'https://avatars.test/alice.png',
      name: 'Alice M.'
    })
    renderRoute('/', { boardsApi })

    const account = await within(await screen.findByRole('banner')).findByRole(
      'button',
      { name: 'Alice M.' }
    )

    expect(account.querySelector('img')).toHaveAttribute(
      'src',
      'https://avatars.test/alice.png'
    )
  })

  it('moves focus into the account menu so Escape closes it', async () => {
    renderRoute('/', { boardsApi: fakeBoardsApi() })

    fireEvent.click(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Alice Martin'
      })
    )
    const first = await screen.findByRole('menuitem', {
      name: 'Keyboard shortcuts'
    })
    await waitFor(() => {
      expect(first).toHaveFocus()
    })
    fireEvent.keyDown(first, { key: 'Escape' })

    await waitFor(() => {
      expect(screen.queryByRole('menu')).toBeNull()
    })
  })

  it('opens the keyboard shortcuts from the account menu', async () => {
    renderRoute('/', { boardsApi: fakeBoardsApi() })

    fireEvent.click(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Alice Martin'
      })
    )
    const item = await screen.findByRole('menuitem', {
      name: 'Keyboard shortcuts'
    })
    expect(item).toHaveTextContent('?')
    expect(item).toHaveAttribute('aria-keyshortcuts', '?')
    fireEvent.click(item)

    const help = await screen.findByRole('dialog', {
      name: 'Keyboard shortcuts'
    })
    expect(help).toHaveTextContent(
      'Shortcuts work when you are not typing in a field.'
    )
    await waitFor(() => {
      expect(screen.queryByRole('menu')).toBeNull()
    })
  })

  it('closes the account menu when ? opens the keyboard shortcuts', async () => {
    renderRoute('/', { boardsApi: fakeBoardsApi() })

    fireEvent.click(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Alice Martin'
      })
    )
    fireEvent.keyDown(await screen.findByRole('menu'), { key: '?' })

    expect(
      await screen.findByRole('dialog', { name: 'Keyboard shortcuts' })
    ).toHaveAccessibleDescription(
      'Shortcuts work when you are not typing in a field.'
    )
    await waitFor(() => {
      expect(screen.queryByRole('menu')).toBeNull()
    })
  })

  it('keeps only menu items in the account menu', async () => {
    renderRoute('/', { boardsApi: fakeBoardsApi() })

    fireEvent.click(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Alice Martin'
      })
    )
    const menu = await screen.findByRole('menu')

    expect([...menu.children].map(child => child.getAttribute('role'))).toEqual(
      ['menuitem', 'menuitemcheckbox', 'separator', 'menuitem']
    )
    expect(screen.getByText('alice@example.com')).toBeVisible()
  })

  it('turns high contrast on and off from the account menu, which stays open', async () => {
    renderRoute('/', { boardsApi: fakeBoardsApi() })

    fireEvent.click(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Alice Martin'
      })
    )
    const item = await screen.findByRole('menuitemcheckbox', {
      name: 'High contrast'
    })
    expect(item).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(item)

    expect(item).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-contrast', 'high')
    expect(localStorage.getItem('twake-tasks:contrast')).toBe('high')

    fireEvent.click(item)

    expect(item).toHaveAttribute('aria-checked', 'false')
    expect(document.documentElement).not.toHaveAttribute('data-contrast')
    expect(localStorage.getItem('twake-tasks:contrast')).toBe('standard')
  })

  it('closes the account menu when the page changes', async () => {
    renderRoute('/', { boardsApi: fakeBoardsApi() })
    fireEvent.click(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Alice Martin'
      })
    )
    await screen.findByRole('menu')

    fireEvent.keyDown(document.body, { key: 'g' })
    fireEvent.keyDown(document.body, { key: 't' })

    expect(await screen.findByRole('heading', { name: 'Today' })).toBeVisible()
    await waitFor(() => {
      expect(screen.queryByRole('menu')).toBeNull()
    })
  })

  it('links the app name to Home', async () => {
    renderRoute('/boards/board-1', { boardsApi: fakeBoardsApi() })

    expect(
      within(await screen.findByRole('banner')).getByRole('link', {
        name: 'Twake Project'
      })
    ).toHaveAttribute('href', '/')
  })

  it('offers a search box in the header', async () => {
    renderRoute('/', { boardsApi: fakeBoardsApi() })

    expect(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Search'
      })
    ).toBeInTheDocument()
  })

  it('lists the views in the sidebar and marks the current one', async () => {
    renderRoute('/upcoming')

    const nav = within(await screen.findByRole('list', { name: 'Main menu' }))
    expect(
      nav.getAllByRole('link').map(link => link.getAttribute('href'))
    ).toEqual([
      '/',
      '/boards',
      '/today',
      '/upcoming',
      '/mine',
      '/filters',
      '/notifications'
    ])
    expect(
      ['Archived boards', 'Settings', 'Bin'].map(name =>
        within(screen.getByRole('list', { name }))
          .getAllByRole('link')
          .map(link => link.getAttribute('href'))
      )
    ).toEqual([['/archives'], ['/settings'], ['/bin']])
    expect(nav.getAllByRole('link').map(link => link.textContent)).toEqual([
      'Home',
      'All boards',
      'Today',
      'Future',
      'My tasks',
      'Filters',
      'Notifications'
    ])
    expect(nav.getByRole('link', { name: 'Future' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(nav.getByRole('link', { name: 'All boards' })).not.toHaveAttribute(
      'aria-current'
    )
  })

  it('lights Archives, not All boards, on an archived board', async () => {
    const old = aBoard({ name: 'Old plans', archived: true })
    renderRoute(`/boards/${old.id}`, { boardsApi: fakeBoardsApi([old]) })

    const archives = within(
      await screen.findByRole('list', { name: 'Archived boards' })
    ).getByRole('link', { name: 'Archives' })
    await waitFor(() => {
      expect(archives).toHaveAttribute('aria-current', 'page')
    })
    expect(
      within(screen.getByRole('list', { name: 'Main menu' })).getByRole(
        'link',
        { name: 'All boards' }
      )
    ).not.toHaveAttribute('aria-current')
  })

  it('lists the last five boards opened in the sidebar, the latest first', async () => {
    const boards = ['A', 'B', 'C', 'D', 'E', 'F'].map(name => ({
      ...aBoard({ name, keyPrefix: name.repeat(3) }),
      id: `board-${name}`
    }))
    const { router } = renderRoute('/today', {
      boardsApi: fakeBoardsApi(boards)
    })
    expect(screen.queryByRole('list', { name: 'Recent' })).toBeNull()

    for (const name of ['A', 'B', 'C', 'D', 'E', 'F', 'B']) {
      await act(() => router.navigate(`/boards/board-${name}`))
      await screen.findByRole('heading', { level: 1, name })
    }

    const recent = within(await screen.findByRole('list', { name: 'Recent' }))
    expect(
      recent.getAllByRole('link').map(link => link.getAttribute('href'))
    ).toEqual([
      '/boards/board-B',
      '/boards/board-F',
      '/boards/board-E',
      '/boards/board-D',
      '/boards/board-C'
    ])
  })

  it('lights an open board under Recent, not All boards', async () => {
    const boardsApi = fakeBoardsApi([
      { ...aBoard(), id: 'board-1', name: 'Launch' }
    ])
    renderRoute('/boards/board-1', { boardsApi })

    const recent = within(await screen.findByRole('list', { name: 'Recent' }))
    expect(await recent.findByRole('link', { name: 'Launch' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(
      within(screen.getByRole('list', { name: 'Main menu' })).getByRole(
        'link',
        { name: 'All boards' }
      )
    ).not.toHaveAttribute('aria-current')
  })

  it.each([
    ['hover', fireEvent.mouseOver],
    [
      'keyboard focus',
      (link: HTMLElement) => {
        fireEvent.keyDown(document.body, { key: 'Tab' })
        act(() => {
          link.focus()
        })
      }
    ]
  ])(
    'shows the whole name of a board the sidebar cuts, on %s',
    async (_, reach) => {
      const name = 'ux-audit-6 Website relaunch, content and design review'
      const boardsApi = fakeBoardsApi([{ ...aBoard(), id: 'board-1', name }])
      renderRoute('/boards/board-1', { boardsApi })

      const recent = within(await screen.findByRole('list', { name: 'Recent' }))
      const link = await recent.findByRole('link', { name })
      const text = within(link).getByText(name)
      Object.defineProperty(text, 'scrollWidth', { value: 400 })
      Object.defineProperty(text, 'clientWidth', { value: 200 })
      reach(link)

      expect(await screen.findByRole('tooltip')).toHaveTextContent(name)
    }
  )

  it('lights Filters on a saved filter', async () => {
    const boardsApi = fakeBoardsApi()
    const { id } = await boardsApi.createFilter({
      name: 'Urgent',
      criteria: { priority: [1] }
    })
    renderRoute(`/filters/${id}`, { boardsApi })

    const nav = within(await screen.findByRole('list', { name: 'Main menu' }))
    expect(nav.getByRole('link', { name: 'Filters' })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  it('makes a board from the + beside All boards, then opens it', async () => {
    const boardsApi = fakeBoardsApi()
    renderRoute('/today', { boardsApi })

    const nav = within(await screen.findByRole('list', { name: 'Main menu' }))
    fireEvent.click(nav.getByRole('button', { name: 'New board' }))
    const dialog = within(await screen.findByRole('dialog'))
    fireEvent.change(dialog.getByLabelText(/^Board name/), {
      target: { value: 'Roadmap' }
    })
    fireEvent.click(dialog.getByRole('button', { name: 'Create board' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull()
    })
    expect(boardsApi.createBoard).toHaveBeenCalledWith({
      name: 'Roadmap',
      keyPrefix: 'ROA',
      language: 'en',
      preset: 'kanban'
    })
    await waitFor(() => {
      expect(
        within(screen.getByRole('list', { name: 'Recent' })).getByRole('link', {
          name: 'Roadmap'
        })
      ).toHaveAttribute('aria-current', 'page')
    })
  })

  it('counts unread notifications until they are read, not when the page is visited', async () => {
    const boardsApi = fakeBoardsApi()
    boardsApi.notifications.push(aNotification({ reason: 'assigned' }))
    renderRoute('/today', { boardsApi })

    const nav = within(await screen.findByRole('list', { name: 'Main menu' }))
    fireEvent.click(
      await nav.findByRole('link', { name: 'Notifications, 1 unread' })
    )
    const markAll = await screen.findByRole('button', {
      name: 'Mark all as read'
    })
    await act(() => Promise.resolve())
    const active = nav.getByRole('link', { name: 'Notifications, 1 unread' })
    // The count stays readable on its pill while the link is active.
    expect(within(active).getByText('1')).not.toHaveStyle({
      color: 'var(--twake-palette-primary-main)'
    })

    fireEvent.click(markAll)

    expect(
      await nav.findByRole('link', { name: 'Notifications' })
    ).toBeInTheDocument()
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Mark all as read' })
      ).toBeNull()
    })
  })

  describe('on a phone', () => {
    beforeEach(() => {
      phoneScreen()
    })
    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it('puts the search in the platform bar, and the menu beside the page title', async () => {
      const session = fakeSession(() => Promise.resolve(fakeUser('id-token')))
      renderRoute('/today', { session, boardsApi: fakeBoardsApi() })

      const bar = within(await screen.findByRole('banner'))
      expect(bar.getByRole('button', { name: 'Search' })).toBeInTheDocument()
      expect(bar.queryByRole('button', { name: 'Main menu' })).toBe(null)
      expect(
        (
          await screen.findByRole('heading', { level: 1, name: 'Today' })
        ).closest('nav')?.parentElement?.parentElement
      ).toContainElement(screen.getByRole('button', { name: 'Main menu' }))
    })

    it('keeps the navigation in a menu opened beside the search, closed by the next page', async () => {
      const { router } = renderRoute('/', { boardsApi: fakeBoardsApi() })

      expect(await screen.findByRole('banner')).toBeInTheDocument()
      expect(screen.queryByRole('complementary')).toBe(null)
      fireEvent.click(screen.getByRole('button', { name: 'Main menu' }))
      const menu = within(
        await screen.findByRole('dialog', { name: 'Main menu' })
      )
      expect(menu.getByRole('link', { name: 'Filters' })).toBeInTheDocument()
      expect(menu.getByRole('link', { name: 'Archives' })).toBeInTheDocument()
      fireEvent.click(menu.getByRole('link', { name: 'Settings' }))

      expect(router.state.location.pathname).toBe('/settings')
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).toBe(null)
      })

      await act(() => router.navigate(-1))
      expect(router.state.location.pathname).toBe('/')
      expect(screen.queryByRole('dialog')).toBe(null)
    })

    it('creates a task from the floating button, not from the header', async () => {
      renderRoute('/today', { boardsApi: fakeBoardsApi() })

      const header = within(await screen.findByRole('banner'))
      expect(header.queryByRole('button', { name: 'Create task' })).toBe(null)
      const fab = screen.getByRole('button', { name: 'Create task' })
      expect(fab).toHaveTextContent('Create')
      fireEvent.click(fab)

      expect(
        await screen.findByRole('dialog', { name: 'New task' })
      ).toBeInTheDocument()
    })

    it('creates a board from the floating button of the boards page', async () => {
      renderRoute('/boards', { boardsApi: fakeBoardsApi([aBoard()]) })

      fireEvent.click(
        await screen.findByRole('button', { name: 'Create board' })
      )

      expect(
        await screen.findByRole('dialog', { name: 'New board' })
      ).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Create task' })).toBe(null)
    })

    it('titles the menu Project, with a search and a + that creates a task', async () => {
      const { router } = renderRoute('/', { boardsApi: fakeBoardsApi() })

      fireEvent.click(await screen.findByRole('button', { name: 'Main menu' }))
      const menu = within(
        await screen.findByRole('dialog', { name: 'Main menu' })
      )
      expect(menu.getByRole('heading', { name: 'Project' })).toBeInTheDocument()
      fireEvent.click(menu.getByRole('button', { name: 'Create task' }))
      expect(
        await screen.findByRole('dialog', { name: 'New task' })
      ).toBeInTheDocument()
      fireEvent.keyDown(document.activeElement ?? document.body, {
        key: 'Escape'
      })

      fireEvent.click(await screen.findByRole('button', { name: 'Main menu' }))
      fireEvent.click(
        within(
          await screen.findByRole('dialog', { name: 'Main menu' })
        ).getByRole('button', { name: 'Search' })
      )
      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/search')
      })
      await waitFor(() => {
        expect(screen.queryByRole('dialog', { name: 'Main menu' })).toBe(null)
      })
    })

    it('draws Home as an outline in the text colour, as the other entries', async () => {
      renderRoute('/', { boardsApi: fakeBoardsApi() })

      fireEvent.click(await screen.findByRole('button', { name: 'Main menu' }))
      const menu = within(
        await screen.findByRole('dialog', { name: 'Main menu' })
      )
      const home = menu.getByRole('link', { name: 'Home' })
      expect(home.querySelector('svg')).toHaveAttribute('fill', 'currentColor')
    })
  })

  it('follows the UI language in the header, page language and title', async () => {
    renderRoute('/', { lang: 'fr' })

    fireEvent.click(
      within(await screen.findByRole('banner')).getByRole('button', {
        name: 'Alice Martin'
      })
    )
    expect(
      await screen.findByRole('menuitem', { name: 'Se déconnecter' })
    ).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('fr')
    await waitFor(() => {
      expect(document.title).toBe('Accueil - Twake Project')
    })
  })
})
