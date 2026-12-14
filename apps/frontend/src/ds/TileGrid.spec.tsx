import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { CardGrid, CreateCard } from '@/ds/TileGrid'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('CreateCard', () => {
  it('sits on the page background, its title primary and its text secondary', async () => {
    renderWithProviders(
      <CardGrid label="Boards">
        <CreateCard
          icon={null}
          title="Create a board"
          text="Plan work with your team"
          onClick={vi.fn()}
        />
      </CardGrid>
    )

    const card = await screen.findByRole('button', { name: /Create a board/ })
    expect(getComputedStyle(card).backgroundColor).toContain(
      'palette-background-default'
    )
    expect(
      getComputedStyle(screen.getByText('Create a board')).color
    ).toContain('palette-text-primary')
    expect(
      getComputedStyle(screen.getByText('Plan work with your team')).color
    ).toContain('palette-text-secondary')
  })
})
