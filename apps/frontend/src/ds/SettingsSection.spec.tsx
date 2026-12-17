import { Bell, Mosaic } from '@linagora/twake-icons'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SettingsTabs, SwitchRow, SwitchTable } from '@/ds/SettingsSection'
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

  it('writes every tab 36 px high, without spacing out its letters', async () => {
    renderTabs()

    for (const name of ['Notifications', 'Templates']) {
      expect(await screen.findByRole('tab', { name })).toHaveStyle({
        height: '36px',
        letterSpacing: '0'
      })
    }
  })

  it('shares the row out on a phone and greys the tabs not chosen', async () => {
    renderTabs()
    await screen.findByRole('tablist', { name: 'Sections' })

    const styles = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    expect(styles).toMatch(
      /\.MuiTab-root:not\(\.Mui-selected\)\{color:[^;]*text-secondary\);font-weight:400;/
    )
    expect(styles).toMatch(/\.MuiTab-root\{[^}]*flex-grow:1;/)
  })
})

describe('SwitchTable', () => {
  it('frames the events in a 12 px card past a phone, rows 64 px high', async () => {
    renderWithProviders(
      <SwitchTable columns={['Event', 'In app']}>
        <SwitchRow
          icon={Bell}
          label="Mentioned"
          hint="When someone mentions you"
          switches={[{ key: 'inApp', control: <input type="checkbox" /> }]}
        />
      </SwitchTable>
    )

    const table = await screen.findByRole('table')
    const rules = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .filter(text =>
        [...table.classList].some(name => text.includes(`.${name}`))
      )
      .join('')
    expect(rules).toMatch(/@media \(min-width:\s*\d+px\)/)
    expect(rules).toContain('border-radius:12px')
    expect(rules).toContain('height:64px')
  })
})
