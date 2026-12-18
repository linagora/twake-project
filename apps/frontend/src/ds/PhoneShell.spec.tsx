import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { MenuButton, MenuContext } from '@/ds/PhoneShell'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('MenuButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('leaves its 16 px icon whole in a 40 px circle of the hover tint', async () => {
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
    const tinted = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .some(
        text =>
          [...button.classList].some(name => text.includes(`.${name}`)) &&
          /background-color:[^;]*action-hover/.test(text)
      )
    expect(tinted).toBe(true)
  })
})
