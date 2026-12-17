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
})
