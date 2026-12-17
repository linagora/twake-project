import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MetaChip } from '@/ds/Columns'
import { TaskRow } from '@/ds/TaskList'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('TaskRow', () => {
  it('keeps a fact with a tooltip above the row link', async () => {
    renderWithProviders(
      <ul>
        <TaskRow
          label="DES-1 Logo"
          title={<a href="/boards/b?task=DES-1">Logo</a>}
          context="DES-1 · Design"
          facts={<time title="Oct 24, 2026, 19:21">16 min ago</time>}
        />
      </ul>
    )

    const time = await screen.findByTitle('Oct 24, 2026, 19:21')
    expect(getComputedStyle(time).position).toBe('relative')
    expect(getComputedStyle(time).zIndex).toBe('1')
  })

  it('wraps its title on a phone and keeps an ordinary date on a chip', async () => {
    renderWithProviders(
      <ul>
        <TaskRow
          label="DES-1 Logo"
          title="Logo"
          context="DES-1 · Design"
          facts={
            <MetaChip icon={null} tone="plain" date label="Due Dec 21">
              Dec 21
            </MetaChip>
          }
        />
      </ul>
    )
    await screen.findByRole('img', { name: 'Due Dec 21' })

    const styles = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    expect(styles).toMatch(
      /\.TaskRow-title,[^{]*\.TaskRow-excerpt\{white-space:normal;\}/
    )
    expect(styles).toMatch(/\.MetaChip-plainDate\{[^}]*background-color:/)
  })
})
