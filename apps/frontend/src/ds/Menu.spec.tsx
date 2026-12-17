import { MenuItem } from '@linagora/twake-mui'
import { screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Menu, MenuHeading } from '@/ds/Menu'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderWithProviders } from '@/testing/renderWithProviders'

function paperOf(menu: HTMLElement): HTMLElement {
  const paper = menu.closest<HTMLElement>('.MuiPaper-root')
  if (!paper) throw new Error('No paper around the menu')
  return paper
}

function renderMenu(anchored = false): void {
  const anchor = document.createElement('button')
  document.body.append(anchor)
  renderWithProviders(
    <Menu
      anchorEl={anchor}
      anchored={anchored}
      open
      heading={<MenuHeading above="LCH-7" title="Réunion finale" />}
      slotProps={{ list: { 'aria-label': 'Do' } }}
    >
      <MenuItem>Rename</MenuItem>
    </Menu>
  )
}

describe('Menu', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens beside its anchor on a wide screen', async () => {
    renderMenu()

    const menu = await screen.findByRole('menu', { name: 'Do' })
    expect(paperOf(menu).style.top).not.toBe('')
  })

  it('rounds its corners by 12 px, as its design', async () => {
    renderMenu()

    const menu = await screen.findByRole('menu', { name: 'Do' })
    expect(paperOf(menu)).toHaveStyle({ borderRadius: '12px' })
  })

  it('rises from the bottom of a phone screen instead', async () => {
    phoneScreen()
    renderMenu()

    const menu = await screen.findByRole('menu', { name: 'Do' })
    expect(paperOf(menu).style.top).toBe('')
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toBeVisible()
  })

  it('drops from its anchor on a phone when anchored, as a pick in a sheet', async () => {
    phoneScreen()
    renderMenu(true)

    const menu = await screen.findByRole('menu', { name: 'Do' })
    expect(paperOf(menu).style.top).not.toBe('')
    expect(screen.queryByText('Réunion finale')).toBe(null)
  })

  it('names what it acts on above its items on a phone only', async () => {
    renderMenu()
    await screen.findByRole('menu', { name: 'Do' })
    expect(screen.queryByText('Réunion finale')).toBe(null)
  })

  it('heads its sheet with what it acts on', async () => {
    phoneScreen()
    renderMenu()

    const menu = await screen.findByRole('menu', { name: 'Do' })
    expect(within(menu).getByText('Réunion finale')).toBeVisible()
    expect(within(menu).getByText('LCH-7')).toBeVisible()
    expect(within(menu).getAllByRole('menuitem')).toHaveLength(1)
  })
})
