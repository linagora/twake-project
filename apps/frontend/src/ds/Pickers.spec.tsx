import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { EditorActions, EditorPopover } from '@/ds/EditorPopover'
import { DayCalendar, PickersProvider } from '@/ds/Pickers'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderWithProviders } from '@/testing/renderWithProviders'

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

describe('EditorPopover', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens as a titled page with a way back on a phone', async () => {
    phoneScreen()
    const onClose = vi.fn()
    renderWithProviders(
      <EditorPopover
        label="Dates"
        subtitle="LCH-1 · Press release"
        back="Back"
        anchor={document.body}
        onClose={onClose}
        onSubmit={() => undefined}
      >
        <EditorActions>
          <button type="submit">Save dates</button>
        </EditorActions>
      </EditorPopover>
    )

    expect(
      await screen.findByRole('dialog', { name: 'Dates' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Dates' })
    ).toBeInTheDocument()
    expect(screen.getByText('LCH-1 · Press release')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(onClose).toHaveBeenCalled()
  })
})
