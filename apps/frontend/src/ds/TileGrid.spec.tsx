import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { BoardCard, CardGrid, CreateCard } from '@/ds/TileGrid'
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

describe('BoardCard', () => {
  it('cuts a long open count short before the footer action', async () => {
    renderWithProviders(
      <ul>
        <BoardCard
          label="test"
          title="test"
          icon={null}
          meta="Aucune tâche ouverte"
          starred={false}
          footerAction={<button type="button">Désarchiver</button>}
        />
      </ul>
    )

    expect(await screen.findByText('Aucune tâche ouverte')).toHaveStyle({
      maxWidth: '100%'
    })
    expect(
      screen.getByRole('button', { name: 'Désarchiver' }).parentElement
    ).toHaveStyle({ flexShrink: '0' })
  })
})
