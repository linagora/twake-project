import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { DayCalendar } from '@/ds/Pickers'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('DayCalendar', () => {
  it('starts the week on Monday', async () => {
    renderWithProviders(<DayCalendar value="2026-12-15" onChange={vi.fn()} />)

    const [first] = await screen.findAllByRole('columnheader')
    expect(first).toHaveAccessibleName('Monday')
  })
})
