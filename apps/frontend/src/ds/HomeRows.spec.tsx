import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ActivityRow, HomeTaskRow } from '@/ds/HomeRows'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('HomeRows', () => {
  it('lines a task up with its key and board', async () => {
    renderWithProviders(
      <ul>
        <HomeTaskRow
          label="LCH-1 Press release"
          title="Press release"
          taskKey="LCH-1"
          board="Launch plan"
          priority={null}
          due={null}
        />
      </ul>
    )

    const row = await screen.findByRole('listitem', {
      name: 'LCH-1 Press release'
    })
    expect(row).toHaveTextContent('Press releaseLCH-1Launch plan')
  })

  it('says who did what on which task, then where and when', async () => {
    renderWithProviders(
      <ul>
        <ActivityRow
          avatar={null}
          sentence="Bob assigned you"
          task="Demo video"
          meta="LCH-18 · Launch plan · 12 minutes ago"
        />
      </ul>
    )

    expect(await screen.findByRole('listitem')).toHaveTextContent(
      'Bob assigned youDemo videoLCH-18 · Launch plan · 12 minutes ago'
    )
  })
})
