import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { GanttGrip } from '@/ds/GanttRow'
import { phoneRuleOf } from '@/testing/phoneRule'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('a timeline row', () => {
  it('hides its grip on a phone, as its design', async () => {
    renderWithProviders(<GanttGrip label="Move LCH-7" />)

    const grip = await screen.findByLabelText('Move LCH-7')
    expect(phoneRuleOf(grip)).toMatch(/display:none/)
  })
})
