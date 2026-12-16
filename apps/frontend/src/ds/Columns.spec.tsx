import { screen } from '@testing-library/react'
import { Avatar } from '@linagora/twake-mui'
import { describe, expect, it } from 'vitest'

import { AvatarStack, Card, CardTitle, Column, labelTone } from '@/ds/Columns'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('Column', () => {
  it('breaks a column name or card title that has no spaces', async () => {
    const name = 'y'.repeat(300)
    const title = 'x'.repeat(300)
    renderWithProviders(
      <Column title={name} count={1}>
        <Card label={title}>
          <CardTitle>{title}</CardTitle>
        </Card>
      </Column>
    )

    const heading = await screen.findByRole('heading', { name })
    const card = screen.getByRole('article', { name: title })
    expect(getComputedStyle(heading).overflowWrap).toBe('anywhere')
    expect(getComputedStyle(card).overflowWrap).toBe('anywhere')
  })

  it('lets the browser skip the rendering of a card off screen', async () => {
    renderWithProviders(
      <Card label="Ship it">
        <CardTitle>Ship it</CardTitle>
      </Card>
    )

    const style = getComputedStyle(
      await screen.findByRole('article', { name: 'Ship it' })
    )
    expect(style.getPropertyValue('content-visibility')).toBe('auto')
    expect(style.getPropertyValue('contain-intrinsic-size')).toBe('auto 96px')
  })

  it('greys a selected card with the selected action colour', async () => {
    renderWithProviders(
      <Card label="Ship it" selected>
        <CardTitle>Ship it</CardTitle>
      </Card>
    )

    const style = getComputedStyle(
      await screen.findByRole('article', { name: 'Ship it' })
    )
    expect(style.backgroundImage).toContain('action-selected')
    expect(style.borderColor).not.toContain('primary')
  })
})

describe('AvatarStack', () => {
  it.each([
    [24, 10],
    [32, 13.33]
  ])('scales the initials of %ipx avatars to %spx', async (size, fontSize) => {
    renderWithProviders(
      <AvatarStack size={size}>
        <Avatar size={size} role="img" aria-label="Maya M">
          MM
        </Avatar>
      </AvatarStack>
    )

    const avatar = await screen.findByRole('img', { name: 'Maya M' })
    expect(parseFloat(getComputedStyle(avatar).fontSize)).toBeCloseTo(
      fontSize,
      1
    )
  })
})

describe('labelTone', () => {
  it.each([
    ['Marketing', null, 'pink'],
    ['Backend', null, 'info'],
    ['Design', null, 'violet'],
    ['Legal', null, 'warning'],
    ['Press', null, 'success'],
    ['Any', '#ED768D', 'pink'],
    ['Any', '#2D83FF', 'info'],
    ['Any', '#7E57E3', 'violet'],
    ['Any', '#EDA91D', 'warning'],
    ['Any', '#038199', 'success'],
    ['Any', '#646580', 'muted']
  ])('gives %s (%s) the %s tone of the designs', (name, color, tone) => {
    expect(labelTone(name, color)).toBe(tone)
  })
})
