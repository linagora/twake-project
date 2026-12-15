import { Label } from '@linagora/twake-icons'
import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Icon } from '@/ds/Icon'
import { Property, PropertySelect } from '@/ds/SidePanel'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('Property', () => {
  it('writes the label and its icon in the primary text colour', async () => {
    renderWithProviders(
      <dl>
        <Property icon={<Icon icon={Label} />} label="Labels">
          None
        </Property>
      </dl>
    )

    const label = await screen.findByText('Labels')
    const term = label.closest('dt')
    expect(term && getComputedStyle(term).color).toContain('text-primary')
    expect(label).toHaveStyle({ fontWeight: '500' })
  })
})

describe('PropertySelect', () => {
  it('writes an empty value in the secondary text colour', async () => {
    renderWithProviders(
      <PropertySelect
        labelId="priority"
        value=""
        options={[
          { value: '', label: 'None' },
          { value: '1', label: 'P1' }
        ]}
        onChange={vi.fn()}
      />
    )

    const value = await screen.findByRole('combobox')
    expect(getComputedStyle(value).color).toContain('text-secondary')
  })
})
