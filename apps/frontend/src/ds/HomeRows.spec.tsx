import { screen } from '@testing-library/react'
import { describe, expect, it, onTestFinished, vi } from 'vitest'

import { ActivityRow, HomeTaskRow } from '@/ds/HomeRows'
import { phoneScreen } from '@/testing/phoneScreen'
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
    expect(screen.queryByText('LCH-1 · Launch plan')).toBeNull()
  })

  it('says who did what on which task, then where and when', async () => {
    renderWithProviders(
      <ul>
        <ActivityRow
          avatar={null}
          who="Bob"
          sentence="Bob assigned you"
          task="Demo video"
          meta="LCH-18 · Launch plan · 12 minutes ago"
        />
      </ul>
    )

    expect(await screen.findByRole('listitem')).toHaveTextContent(
      'Bob assigned youDemo videoLCH-18 · Launch plan · 12 minutes ago'
    )
    expect(screen.getByText('Bob')).toHaveProperty('tagName', 'STRONG')
  })

  it('puts the key and board under the title on a phone', async () => {
    phoneScreen()
    onTestFinished(() => {
      vi.unstubAllGlobals()
    })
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

    expect(await screen.findByText('LCH-1 · Launch plan')).toBeInTheDocument()
  })
})
