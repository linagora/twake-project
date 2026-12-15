import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AddButton } from '@/ds/AddButton'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('AddButton', () => {
  it('draws a 16px grey plus in a 32px button', async () => {
    renderWithProviders(<AddButton label="Add a label" />)

    const button = await screen.findByRole('button', { name: 'Add a label' })
    expect(button).toHaveStyle({ padding: '8px' })
    expect(getComputedStyle(button).color).toContain('text-secondary')
    expect(button.querySelector('svg')).toHaveAttribute('width', '16')
  })
})
