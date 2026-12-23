import { Button } from '@linagora/twake-mui'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { CreateCard } from '@/ds/CreateCard'
import { BoardCard, CardGrid, CardGridTitle } from '@/ds/TileGrid'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('CardGridTitle', () => {
  it('writes a phone section title as a 12px medium caption', async () => {
    renderWithProviders(<CardGridTitle id="favorites">Favorites</CardGridTitle>)

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Favorites' })
    ).toHaveAttribute('id', 'favorites')
    const styles = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    // The design system's caption, medium
    const phone =
      /@media \(max-width:[\d.]+px\)\{[^{}]*\{([^{}]*font-size:12px;[^{}]*)\}/.exec(
        styles
      )?.[1]
    for (const rule of [
      'font-size:12px;',
      'font-weight:500;',
      'letter-spacing:0.5px;',
      'line-height:1.317;'
    ])
      expect(phone).toContain(rule)
    expect(styles).not.toMatch(/@media \(min-width:0px\)/)
  })
})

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

  it('sets an archived footer apart under a line on a phone, its action a pill', async () => {
    renderWithProviders(
      <ul>
        <BoardCard
          label="test"
          title="test"
          icon={null}
          meta="No open tasks"
          starred={false}
          footerAction={<Button>Unarchive</Button>}
        />
      </ul>
    )
    await screen.findByRole('button', { name: 'Unarchive' })

    const styles = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    expect(styles).toMatch(
      /@media \(max-width:[\d.]+px\)\{[^}]*padding-top:10px;border-top:1px solid/
    )
    expect(styles).toMatch(/\.MuiButton-root\{[^}]*height:32px;/)
    expect(styles).toMatch(/\.MuiButton-root\{[^}]*border-radius:100px;/)
  })

  it('gives its star and menu finger sized buttons on a touch screen', async () => {
    renderWithProviders(
      <ul>
        <BoardCard
          label="Hiring"
          title="Hiring"
          icon={null}
          meta=""
          starred={false}
          star={<button type="button">Star</button>}
          menu={<button type="button">Menu</button>}
        />
      </ul>
    )

    expect(
      await screen.findByRole('button', { name: 'Menu' })
    ).toBeInTheDocument()
    const rules = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    expect(rules).toMatch(
      /hover: none\)\{\.(css-\w+)\{[^}]*height:36px;right:var\(--twake-spacing\);\}\.\1 \.MuiIconButton-root\{padding:var\(--twake-spacing\);\}/
    )
  })
})
