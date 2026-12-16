import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { StatCards } from '@/ds/StatCards'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('StatCards', () => {
  it('lists each count under its label, with its icon', async () => {
    renderWithProviders(
      <StatCards
        label="Your tasks in numbers"
        stats={[
          { label: 'open', value: 8, icon: <svg data-testid="open-icon" /> },
          { label: 'late', value: 1, tone: 'error' }
        ]}
      />
    )

    const list = within(
      await screen.findByRole('list', { name: 'Your tasks in numbers' })
    )
    expect(list.getAllByRole('listitem').map(item => item.textContent)).toEqual(
      ['open8', 'late1']
    )
    expect(list.getByTestId('open-icon').closest('li')).toHaveTextContent(
      'open8'
    )
  })
})
