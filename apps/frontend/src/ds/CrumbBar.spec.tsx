import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CrumbRow, CrumbTrail } from '@/ds/CrumbBar'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('CrumbTrail', () => {
  it('shrinks below its content in a row, for the actions beside it to stay', async () => {
    renderWithProviders(
      <CrumbTrail aria-label="Task">
        <span>Design</span>
        <span>DES-1</span>
      </CrumbTrail>
    )

    const trail = await screen.findByRole('navigation', { name: 'Task' })
    expect(getComputedStyle(trail).minWidth).toBe('0px')
  })
})

describe('CrumbRow', () => {
  it('sets its subtitle 4px under the title on a phone', async () => {
    renderWithProviders(
      <CrumbRow subtitle="Save task views">
        <h1>Filters</h1>
      </CrumbRow>
    )

    const subtitle = await screen.findByText('Save task views')
    const styles = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    expect(styles).toMatch(
      new RegExp(
        `\\.${subtitle.className.split(' ').at(-1) ?? ''}\\{[^}]*margin-top:calc\\(0\\.5 \\* var\\(--twake-spacing\\)\\);[^}]*line-height:19px;`
      )
    )
  })
})
