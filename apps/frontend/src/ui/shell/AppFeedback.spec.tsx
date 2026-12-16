import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { fakeBoardsApi } from '@/testing/fakeBoardsApi'
import { fakeReporting } from '@/testing/fakeReporting'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderRoute } from '@/testing/renderWithProviders'

async function openAccountMenu() {
  const header = within(await screen.findByRole('banner'))
  fireEvent.click(header.getByRole('button', { name: 'Alice Martin' }))
}

describe('Feedback', () => {
  it('opens the form from the account menu, with the labels of the language', async () => {
    const reporting = fakeReporting()
    renderRoute('/', { reporting, lang: 'fr', boardsApi: fakeBoardsApi() })

    await openAccountMenu()
    fireEvent.click(
      await screen.findByRole('menuitem', { name: 'Donnez-nous votre avis' })
    )

    expect(reporting.open).toHaveBeenCalledWith(
      expect.objectContaining<Record<string, string>>({
        formTitle: 'Donner un avis'
      })
    )
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('floats no button over the page', async () => {
    renderRoute('/', { reporting: fakeReporting() })
    await screen.findByRole('banner')

    expect(screen.queryByTestId('twake-feedback-button')).toBeNull()
  })

  it('opens the form from the menu of a phone', async () => {
    phoneScreen()
    const reporting = fakeReporting()
    renderRoute('/', { reporting })

    fireEvent.click(await screen.findByRole('button', { name: 'Main menu' }))
    const menu = within(
      await screen.findByRole('dialog', { name: 'Main menu' })
    )
    fireEvent.click(menu.getByRole('button', { name: 'Give us feedback' }))

    expect(reporting.open).toHaveBeenCalled()
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Main menu' })).toBeNull()
    })
    vi.unstubAllGlobals()
  })

  it('gives the color scheme of the app to the form', async () => {
    const reporting = fakeReporting()
    renderRoute('/', { reporting })
    await screen.findByRole('banner')

    expect(reporting.setColorScheme).toHaveBeenCalledWith(
      expect.stringMatching(/^(light|dark|system)$/)
    )
  })

  it('offers no feedback when it is off', async () => {
    renderRoute('/', { reporting: fakeReporting({ feedback: false }) })

    await openAccountMenu()
    await screen.findByRole('menuitem', { name: 'Sign out' })

    expect(
      screen.queryByRole('menuitem', { name: 'Give us feedback' })
    ).toBeNull()
  })

  it.each(['/embed/projects/board-1', '/embed/projects/board-1/boards/b1'])(
    'offers no feedback on the embedded view %s',
    async path => {
      const reporting = fakeReporting()
      renderRoute(path, { reporting })
      await screen.findByRole('main')

      expect(screen.queryByText('Give us feedback')).toBeNull()
      expect(reporting.setColorScheme).not.toHaveBeenCalled()
    }
  )
})
