import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PhoneTitle } from '@/ds/PhoneTitle'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('PhoneTitle', () => {
  it('writes the name 14 px, as the phone designs', async () => {
    renderWithProviders(
      <PhoneTitle
        label="Breadcrumb"
        back={null}
        icon={null}
        title="Launch plan"
        heading
      />
    )

    expect(
      await screen.findByRole('heading', { name: 'Launch plan' })
    ).toHaveStyle({ fontSize: '14px', lineHeight: '18px' })
  })
})
