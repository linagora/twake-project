import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DayCalendar, PickersProvider } from '@/ds/Pickers'

const firstWeekday = () => screen.getAllByRole('columnheader')[0]

function renderCalendar(lang: string) {
  render(
    <PickersProvider lang={lang}>
      <DayCalendar value="2026-12-15" onChange={() => undefined} />
    </PickersProvider>
  )
}

describe('DayCalendar', () => {
  it.each(['en', 'fr'])('starts its weeks on Monday in %s', lang => {
    renderCalendar(lang)

    expect(firstWeekday()).toHaveAccessibleName(
      new Intl.DateTimeFormat(lang, { weekday: 'long' }).format(
        new Date(2026, 11, 14)
      )
    )
  })

  it('starts its weeks on the day it is given', () => {
    render(
      <PickersProvider lang="fr" firstDay={6}>
        <DayCalendar value="2026-12-15" onChange={() => undefined} />
      </PickersProvider>
    )

    expect(firstWeekday()).toHaveAccessibleName('samedi')
  })
})
