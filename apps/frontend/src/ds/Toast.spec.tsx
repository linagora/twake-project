import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { WarningToast } from '@/ds/Toast'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('WarningToast', () => {
  it('says its warning in the designs amber, rounded 12px', async () => {
    renderWithProviders(<WarningToast open>You are offline.</WarningToast>)

    const alert = (await screen.findByText('You are offline.')).closest(
      '.MuiAlert-root'
    )
    expect(alert).toHaveAttribute('role', 'status')
    expect(alert).toHaveStyle({
      color: 'rgb(181, 103, 44)',
      borderRadius: '12px'
    })
  })
})
