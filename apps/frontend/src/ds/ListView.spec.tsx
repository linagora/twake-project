import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ListHeader, ListView } from '@/ds/ListView'
import { renderWithProviders } from '@/testing/renderWithProviders'

// jsdom applies no container query, so these read the rule the row is given.
function narrowRuleOf(row: HTMLElement): boolean {
  const classes = [...row.classList]
  return [...document.querySelectorAll('style')].some(style => {
    const text = style.textContent
    return (
      text.includes('@container list (max-width: 57.99rem)') &&
      classes.some(name => text.includes(`.${name}{display:none`))
    )
  })
}

async function renderHeader(order: 'ascending' | 'none'): Promise<HTMLElement> {
  const sort = { order, onSort: () => undefined }
  renderWithProviders(
    <ListView>
      <ListHeader
        columns={[
          { label: 'Task', sort },
          { label: 'Assignees' },
          { label: 'Due' },
          { label: 'Priority' },
          { label: 'Labels' }
        ]}
      />
    </ListView>
  )
  const labels = await screen.findByText('Labels')
  const row = labels.closest<HTMLElement>('[role="row"]')
  if (!row) throw new Error('No heading row')
  return row
}

describe('a narrow list', () => {
  it('hides its heading row, as the phone design', async () => {
    expect(narrowRuleOf(await renderHeader('none'))).toBe(true)
  })

  it('keeps it while sorted, to show the sort and undo it', async () => {
    expect(narrowRuleOf(await renderHeader('ascending'))).toBe(false)
  })
})
