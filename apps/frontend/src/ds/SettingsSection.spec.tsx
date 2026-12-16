import { Bell, Mosaic } from '@linagora/twake-icons'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SettingsTabs } from '@/ds/SettingsSection'
import { renderWithProviders } from '@/testing/renderWithProviders'

function renderTabs() {
  renderWithProviders(
    <SettingsTabs
      label="Sections"
      value="notifications"
      tabs={[
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'templates', icon: Mosaic, label: 'Templates' }
      ]}
      onChange={() => undefined}
      idOf={id => id}
      panelId="panel"
    />
  )
}

describe('SettingsTabs', () => {
  it('lets the shadow of the chosen tab spill out of the row', async () => {
    renderTabs()

    const row = await screen.findByRole('tablist', { name: 'Sections' })
    const scroller = row.parentElement
    expect(scroller && getComputedStyle(scroller).overflow).toBe('visible')
  })

  it('writes every tab in medium, 36 px high, without spacing out its letters', async () => {
    renderTabs()

    for (const name of ['Notifications', 'Templates']) {
      expect(await screen.findByRole('tab', { name })).toHaveStyle({
        fontWeight: '500',
        height: '36px',
        letterSpacing: '0'
      })
    }
  })
})
