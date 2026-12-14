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

  it('writes the chosen tab in semibold', async () => {
    renderTabs()

    expect(
      await screen.findByRole('tab', { name: 'Notifications' })
    ).toHaveStyle({ fontWeight: '600' })
    expect(screen.getByRole('tab', { name: 'Templates' })).not.toHaveStyle({
      fontWeight: '600'
    })
  })
})
