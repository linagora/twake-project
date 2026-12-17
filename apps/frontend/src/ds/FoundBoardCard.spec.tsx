import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FoundBoardCard, FoundBoardGrid } from '@/ds/FoundBoardCard'
import { TaskGroup, TaskStatusIcon } from '@/ds/TaskList'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('FoundBoardCard', () => {
  it('is a 96 px card, 12 px round, its late count tinted', async () => {
    renderWithProviders(
      <FoundBoardGrid label="Boards">
        <FoundBoardCard
          label="Launch plan"
          icon={null}
          title={<a href="/boards/1">Launch plan</a>}
          subtitle="Product launch · LCH"
          open="12 open"
          late="2 late"
        />
      </FoundBoardGrid>
    )

    const card = await screen.findByRole('listitem', { name: 'Launch plan' })
    expect(card).toHaveStyle({ height: '96px', borderRadius: '12px' })
    expect(card).toHaveTextContent('Product launch · LCH')
    expect(screen.getByText('2 late')).toHaveStyle({ fontSize: '12px' })
  })
})

describe('TaskGroup', () => {
  it('heads its rows in 16 px medium beside a count pill', async () => {
    renderWithProviders(
      <TaskGroup label="Tasks" count={4}>
        <li>Task</li>
      </TaskGroup>
    )

    expect(await screen.findByRole('heading', { name: 'Tasks' })).toHaveStyle({
      fontSize: '16px',
      fontWeight: '500'
    })
    expect(screen.getByText('4')).toHaveStyle({ height: '20px' })
    expect(screen.getByRole('list')).toHaveStyle({ borderRadius: '12px' })
  })
})

describe('TaskStatusIcon', () => {
  it('draws a check once done, else a ring', async () => {
    renderWithProviders(
      <ul>
        <li aria-label="Done">
          <TaskStatusIcon done />
        </li>
        <li aria-label="Open">
          <TaskStatusIcon done={false} />
        </li>
      </ul>
    )

    const done = await screen.findByRole('listitem', { name: 'Done' })
    expect(done.querySelector('svg')).not.toBeNull()
    const open = screen.getByRole('listitem', { name: 'Open' })
    expect(open.querySelector('svg')).toBeNull()
    expect(open.firstElementChild).toHaveStyle({ borderRadius: '50%' })
  })
})
