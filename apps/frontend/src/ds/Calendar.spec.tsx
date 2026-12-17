import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CalendarTray } from '@/ds/Calendar'
import { phoneRuleOf } from '@/testing/phoneRule'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('the no date tray', () => {
  it('writes its count bare and grey on a phone, as its design', async () => {
    renderWithProviders(
      <CalendarTray
        label="No date"
        count={3}
        expanded={false}
        onToggle={() => undefined}
      >
        {null}
      </CalendarTray>
    )

    const count = await screen.findByText('3')
    expect(phoneRuleOf(count)).toMatch(/background-color:transparent/)
    expect(phoneRuleOf(count)).toMatch(/font-size:13px/)
  })
})
