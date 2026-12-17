import { ToggleButton } from '@linagora/twake-mui'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ViewToggleGroup } from '@/ds/PageHeader'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('ViewToggleGroup', () => {
  it('lightens its dark track over the page, as its design', async () => {
    renderWithProviders(
      <ViewToggleGroup exclusive value="due" aria-label="Group by">
        <ToggleButton value="due">Due date</ToggleButton>
        <ToggleButton value="board">Board</ToggleButton>
      </ViewToggleGroup>
    )

    const group = await screen.findByRole('group', { name: 'Group by' })
    const classes = [...group.classList]
    const dark = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .filter(text => text.includes('[data-theme="dark"]'))
    expect(
      dark.some(
        text =>
          classes.some(name => text.includes(`.${name}`)) &&
          text.includes('rgba(255,255,255,.072)')
      )
    ).toBe(true)
    expect(getComputedStyle(group).padding).toBe('4px')
  })
})
