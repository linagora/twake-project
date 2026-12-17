import { Flag } from '@linagora/twake-icons'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { FilterBar, FilterChip, FilterField } from '@/ds/FilterBar'
import { renderWithProviders } from '@/testing/renderWithProviders'

function renderBar(panel: boolean) {
  renderWithProviders(
    <FilterBar panel={panel} label="Filter tasks" onEscape={vi.fn()}>
      <FilterField label="Filter by title" value="" onChange={vi.fn()} />
      <FilterChip
        icon={Flag}
        name="Priority"
        shown=""
        removeLabel="Remove"
        options={[{ value: 1, name: 'P1' }]}
        value={[]}
        onChange={vi.fn()}
      />
    </FilterBar>
  )
}

describe('FilterBar', () => {
  it('sits on a 12 px panel, its criteria 44 px high with their icon', async () => {
    renderBar(true)

    const bar = await screen.findByRole('search', { name: 'Filter tasks' })
    const rules = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .filter(text =>
        [...bar.classList].some(name => text.includes(`.${name}`))
      )
      .join('')
    expect(rules).toContain('padding:calc(1.5 * var(--twake-spacing))')
    expect(rules).toContain('border-radius:12px')
    const chip = screen.getByRole('button', { name: /Priority/ })
    expect(chip).toHaveStyle({ height: '44px', borderRadius: '8px' })
    expect(chip.querySelectorAll('svg')).toHaveLength(2)
  })

  it('keeps 32 px criteria without an icon outside a panel', async () => {
    renderBar(false)

    const chip = await screen.findByRole('button', { name: /Priority/ })
    expect(chip).not.toHaveStyle({ height: '44px' })
    expect(chip.querySelectorAll('svg')).toHaveLength(1)
  })
})
