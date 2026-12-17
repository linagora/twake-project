import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TaskTable, TaskTableGroup } from '@/ds/TaskTable'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('TaskTableGroup', () => {
  it('lightens its detail after the name, keeping both in its name', async () => {
    renderWithProviders(
      <TaskTable>
        <TaskTableGroup label="Sunday" detail="· Dec 20" count={1}>
          <li>Task</li>
        </TaskTableGroup>
      </TaskTable>
    )

    expect(
      await screen.findByRole('region', { name: 'Sunday · Dec 20' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Sunday · Dec 20' })
    ).toBeInTheDocument()
    expect(getComputedStyle(screen.getByText('· Dec 20')).fontWeight).toBe(
      '400'
    )
  })

  it.each([
    ['tints', undefined, true],
    ['clears beside its action', <button key="move">Move</button>, false]
  ])('%s a late count, as its design', async (_case, action, tinted) => {
    renderWithProviders(
      <TaskTable>
        <TaskTableGroup label="Late" count={2} tone="error" action={action}>
          <li>Task</li>
        </TaskTableGroup>
      </TaskTable>
    )

    const count = await screen.findByText('2')
    const classes = [...count.classList]
    const darkTint = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .some(
        text =>
          text.includes('[data-theme="dark"]') &&
          classes.some(name => text.includes(`.${name}`)) &&
          text.includes('0.16')
      )
    expect(darkTint).toBe(tinted)
  })
})
