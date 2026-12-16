import { screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { ConfirmDialog } from '@/ds/ConfirmDialog'
import { renderWithProviders } from '@/testing/renderWithProviders'

it('asks in a 440 px dialog with rounder corners, as its design', async () => {
  renderWithProviders(
    <ConfirmDialog
      labels={{
        title: 'Leave “Launch”?',
        text: 'You will no longer see it.',
        cancel: 'Cancel',
        confirm: 'Leave'
      }}
      onCancel={vi.fn()}
      onConfirm={vi.fn()}
    />
  )

  expect(
    await screen.findByRole('dialog', { name: 'Leave “Launch”?' })
  ).toHaveStyle({
    width: '440px',
    borderRadius: '12px'
  })
})
