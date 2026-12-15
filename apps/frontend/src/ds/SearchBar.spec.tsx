import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SearchBar } from '@/ds/SearchBar'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('SearchBar', () => {
  it('draws its magnifier in the secondary text colour', async () => {
    renderWithProviders(<SearchBar placeholder="Find" />)

    const field = await screen.findByLabelText('Find')
    const icon = field.closest('form')?.querySelector('.SearchBar-icon')
    expect(icon && getComputedStyle(icon).color).toContain('text-secondary')
  })
})
