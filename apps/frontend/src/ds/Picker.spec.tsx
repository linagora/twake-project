import { fireEvent, screen } from '@testing-library/react'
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
        done="Done"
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
})
