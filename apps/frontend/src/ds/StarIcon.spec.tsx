import { waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { StarIcon } from '@/ds/StarIcon'
import { renderWithProviders } from '@/testing/renderWithProviders'

const YELLOW = 'rgb(255, 202, 40)'

describe('StarIcon', () => {
  it.each([
    [true, true],
    [false, false]
  ])('starred %s draws its star yellow: %s', async (starred, yellow) => {
    const { container } = renderWithProviders(<StarIcon starred={starred} />)

    await waitFor(() => {
      const star = container.querySelector('span.MuiBox-root')
      expect(star).not.toBeNull()
      expect(star && getComputedStyle(star).color === YELLOW).toBe(yellow)
    })
  })
})
