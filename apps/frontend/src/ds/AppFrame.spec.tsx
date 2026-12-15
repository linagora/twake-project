import { Trash } from '@linagora/twake-icons'
import { screen, waitFor } from '@testing-library/react'
import { useContext, type ReactElement } from 'react'
import { createPortal } from 'react-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppFrame } from '@/ds/AppFrame'
import { EmptyState } from '@/ds/EmptyState'
import { PanelHostContext } from '@/ds/SidePanel'
import { findEmptyState } from '@/testing/emptyState'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('AppFrame', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('renders without leaking style props to the DOM', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    renderWithProviders(
      <AppFrame
        topBar={<header>Top</header>}
        sidebar={<nav>Side</nav>}
        menu={{ label: 'Menu', open: false, setOpen: () => undefined }}
        fab={null}
        skipLabel="Skip to content"
      >
        <p>Body</p>
      </AppFrame>
    )

    expect(await screen.findByText('Body')).toBeInTheDocument()
    expect(error).not.toHaveBeenCalled()
  })

  it('keeps the scrollbar gutter on a page that fits, as on one that scrolls', async () => {
    renderWithProviders(
      <AppFrame
        topBar={<header>Top</header>}
        sidebar={<nav>Side</nav>}
        menu={{ label: 'Menu', open: false, setOpen: () => undefined }}
        fab={null}
        skipLabel="Skip to content"
      >
        <p>Body</p>
      </AppFrame>
    )

    expect((await screen.findByText('Body')).parentElement).toHaveStyle({
      overflow: 'auto',
      scrollbarGutter: 'stable'
    })
  })

  it("centers a page's empty state in the room under its header", async () => {
    renderWithProviders(
      <AppFrame
        topBar={<header>Top</header>}
        sidebar={<nav>Side</nav>}
        menu={{ label: 'Menu', open: false, setOpen: () => undefined }}
        fab={null}
        skipLabel="Skip to content"
      >
        <main>
          <h1>Bin</h1>
          <EmptyState icon={Trash} illustrated title="The bin is empty" />
        </main>
      </AppFrame>
    )

    const state = await findEmptyState('The bin is empty')
    const page = screen.getByRole('main')
    expect(page.parentElement).toHaveStyle({
      display: 'flex',
      flexDirection: 'column'
    })
    expect(page).toHaveStyle({
      display: 'flex',
      flexDirection: 'column',
      flexGrow: '1'
    })
    expect(state).toHaveStyle({ flexGrow: '1', justifyContent: 'center' })
    expect(state.querySelector('.Empty-icon')).toHaveStyle({
      width: '100px',
      height: '100px'
    })
  })

  function OpenTask(): ReactElement | null {
    const host = useContext(PanelHostContext)
    return host && createPortal(<div>Task</div>, host)
  }

  function renderOpenTask() {
    renderWithProviders(
      <AppFrame
        topBar={<header>Top</header>}
        sidebar={<nav>Side</nav>}
        menu={{ label: 'Menu', open: false, setOpen: () => undefined }}
        fab={null}
        skipLabel="Skip to content"
      >
        <OpenTask />
      </AppFrame>
    )
  }

  it('opens a task over the whole window, top bar and sidebar included', async () => {
    renderOpenTask()

    const host = (await screen.findByText('Task')).parentElement
    expect(host).toHaveStyle({ position: 'absolute', top: '0px', left: '0px' })
    expect(host?.parentElement).toHaveStyle({ position: 'relative' })
    expect(host?.parentElement).toContainElement(screen.getByText('Top'))
  })

  it('opens a task under the top bar on a phone', async () => {
    phoneScreen()
    // The top bar and the phone's search row under it.
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(112)
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private readonly measure: () => void) {}
        observe() {
          this.measure()
        }
        disconnect = vi.fn()
      }
    )
    renderOpenTask()

    const host = (await screen.findByText('Task')).parentElement
    await waitFor(() => {
      expect(host).toHaveStyle({ position: 'absolute', top: '112px' })
    })
  })
})
