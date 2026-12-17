import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MenuButton, MenuContext } from '@/ds/PhoneShell'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('MenuButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('leaves its 16 px icon whole in a 40 px circle, tinted in dark', async () => {
    phoneScreen()
    renderWithProviders(
      <MenuContext
        value={{ label: 'Main menu', open: false, setOpen: vi.fn() }}
      >
        <MenuButton />
      </MenuContext>
    )

    const button = await screen.findByRole('button', { name: 'Main menu' })
    expect(button).toHaveStyle({ width: '40px', padding: '0px' })
    const dark = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .some(
        text =>
          text.includes('[data-theme="dark"]') &&
          [...button.classList].some(name => text.includes(`.${name}`)) &&
          text.includes('rgba(255,255,255,.072)')
      )
    expect(dark).toBe(true)
  })
})
