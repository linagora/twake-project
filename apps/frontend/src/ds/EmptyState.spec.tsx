import { Compass } from '@linagora/twake-icons'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { EmptyState } from '@/ds/EmptyState'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('EmptyState', () => {
  it('titles a page that is only this state 20px high, as its design', async () => {
    renderWithProviders(
      <EmptyState
        heading
        illustrated
        icon={Compass}
        title="Page not found"
        text="The link may be broken."
      />
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page not found' })
    ).toHaveStyle({ fontSize: '20px', lineHeight: '28px', fontWeight: '500' })
    expect(screen.getByText('The link may be broken.')).toHaveStyle({
      lineHeight: '20px'
    })
  })
})
