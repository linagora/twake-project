import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PickerOption, PickerPopover } from '@/ds/Picker'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('PickerPopover', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('rises as a titled sheet on a phone, closed from Done', async () => {
    phoneScreen()
    const onClose = vi.fn()
    renderWithProviders(
      <PickerPopover
        label="Assignees"
        closeWith={{ done: 'Done' }}
        anchor={document.body}
        onClose={onClose}
        searchLabel="Search people"
        search=""
        onSearch={() => undefined}
        countLabel={count => `${String(count)} options`}
        footer="Picking a contact shares the board with them."
      >
        <PickerOption checked onToggle={() => undefined}>
          Alice Martin
        </PickerOption>
      </PickerPopover>
    )

    const sheet = await screen.findByRole('dialog', { name: 'Assignees' })
    expect(sheet).not.toHaveClass('MuiDialog-paperFullScreen')
    expect(
      screen.getByRole('heading', { name: 'Assignees' })
    ).toBeInTheDocument()
    expect(
      screen.getByText('Picking a contact shares the board with them.')
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('closes from a cross when asked, and leaves the keyboard down', async () => {
    phoneScreen()
    const onClose = vi.fn()
    renderWithProviders(
      <PickerPopover
        label="Labels"
        closeWith={{ close: 'Close' }}
        anchor={document.body}
        onClose={onClose}
        searchLabel="Search labels"
        search=""
        onSearch={() => undefined}
        countLabel={count => `${String(count)} options`}
      >
        <PickerOption checked onToggle={() => undefined}>
          Marketing
        </PickerOption>
      </PickerPopover>
    )

    const sheet = await screen.findByRole('dialog', { name: 'Labels' })
    // The sheet holds the focus, so Escape closes it and not the page under it.
    await waitFor(() => {
      expect(sheet).toContainElement(document.activeElement as HTMLElement)
    })
    expect(
      screen.getByRole('textbox', { name: 'Search labels' })
    ).not.toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Done' })).toBe(null)
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalled()
  })
})
