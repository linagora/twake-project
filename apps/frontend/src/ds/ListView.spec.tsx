import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ListHeader, ListRow, ListView } from '@/ds/ListView'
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

describe('a phone row', () => {
  it('shows every label and its badge among its facts, as the phone design', async () => {
    const labels = ['Design', 'Marketing', 'Press', 'Legal'].map(name => ({
      key: name,
      name,
      chip: <span>{name}</span>
    }))
    renderWithProviders(
      <ul>
        <ListRow
          phone
          label="LCH-18 Demo"
          taskKey="LCH-18"
          title="Demo"
          badge={<span>2 comments</span>}
          done={false}
          people={null}
          due={<span>Dec 22</span>}
          priority={<span>P3</span>}
          labels={labels}
          moreLabels={count => `+${String(count)}`}
        />
      </ul>
    )

    const row = await screen.findByRole('listitem', { name: 'LCH-18 Demo' })
    for (const name of ['Design', 'Marketing', 'Press', 'Legal']) {
      expect(within(row).getByText(name)).toBeInTheDocument()
    }
    expect(within(row).queryByText(/^\+/)).toBe(null)
    const due = within(row).getByText('Dec 22')
    expect(
      due.compareDocumentPosition(within(row).getByText('2 comments')) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })
})
