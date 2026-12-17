import { Button } from '@linagora/twake-mui'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ShelfBoardRow, ShelfList, ShelfWhen } from '@/ds/ShelfList'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('ShelfBoardRow', () => {
  it('makes its action a pill on a phone card', async () => {
    renderWithProviders(
      <ShelfList label="Deleted boards">
        <ShelfBoardRow
          label="Website"
          icon={null}
          title="Website"
          when={<ShelfWhen date="17 Dec" ago="Deleted this minute" />}
          action={<Button>Restore</Button>}
        />
      </ShelfList>
    )
    await screen.findByRole('button', { name: 'Restore' })

    const styles = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    expect(styles).toMatch(
      /@media \(max-width:[\d.]+px\)\{[^@]*\.MuiButton-root\{[^}]*height:32px;/
    )
    expect(styles).toMatch(/\.MuiButton-root\{[^}]*border-radius:100px;/)
    expect(styles).toMatch(/\.MuiIconButton-root\{width:44px;height:44px;/)
  })
})
