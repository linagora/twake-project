import { CalendarToday } from '@linagora/twake-icons'
import { screen } from '@testing-library/react'
import { Avatar } from '@linagora/twake-mui'
import { describe, expect, it } from 'vitest'

import {
  AvatarStack,
  Card,
  CardTitle,
  Column,
  LabelChip,
  labelTone,
  MetaChip
} from '@/ds/Columns'
import { ScrollHostContext } from '@/ds/CrumbBar'
import { FillingColumns } from '@/ds/FillingColumns'
import { Icon } from '@/ds/Icon'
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

  it('lightens a dark column over its board, as its design', async () => {
    renderWithProviders(
      <Column title="To do" count={0}>
        {null}
      </Column>
    )

    const heading = await screen.findByRole('heading', { name: 'To do' })
    const column = heading.closest('section')
    const classes = column ? [...column.classList] : []
    const dark = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .filter(text => text.includes('[data-theme="dark"]'))
    expect(
      dark.some(
        text =>
          classes.some(name => text.includes(`.${name}`)) &&
          text.includes('rgba(255,255,255,.072)')
      )
    ).toBe(true)
  })

  it('is 320 px wide on a phone, its cards 12 px in, as the phone design', async () => {
    renderWithProviders(
      <Column title="To do" count={0}>
        {null}
      </Column>
    )

    const heading = await screen.findByRole('heading', { name: 'To do' })
    const column = heading.closest('section')
    const own = column?.classList.item(column.classList.length - 1) ?? ''
    const phone = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
      .match(
        new RegExp(`@media \\(min-width:0px\\)\\{\\.${own}\\{[^}]*\\}`, 'g')
      )
      ?.join('')
    expect(phone).toContain('flex:0 0 320px;')
    expect(phone).toContain('padding:8px 12px 12px;')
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

describe('FillingColumns', () => {
  const columns = (
    <FillingColumns>
      <Column title="To do" count={1} footer={<button>Add task</button>}>
        <Card label="Ship it">
          <CardTitle>Ship it</CardTitle>
        </Card>
      </Column>
    </FillingColumns>
  )
  const rowOf = (heading: HTMLElement) =>
    heading.closest('section')?.parentElement ?? heading

  it('scrolls the cards between the header and the footer of their column', async () => {
    renderWithProviders(columns)

    const heading = await screen.findByRole('heading', { name: 'To do' })
    const cards = screen.getByRole('article').parentElement
    if (!cards) throw new Error('The card has no parent')
    expect(getComputedStyle(cards).overflowY).toBe('auto')
    expect(cards).not.toContainElement(heading)
    expect(cards).not.toContainElement(
      screen.getByRole('button', { name: 'Add task' })
    )
  })

  it('goes down to the bottom of the page', async () => {
    renderWithProviders(
      <ScrollHostContext value={document.createElement('div')}>
        {columns}
      </ScrollHostContext>
    )

    const heading = await screen.findByRole('heading', { name: 'To do' })
    expect(getComputedStyle(rowOf(heading)).minHeight).toBe('320px')
  })

  it('grows with its cards out of a page, as in an embed', async () => {
    renderWithProviders(columns)

    const heading = await screen.findByRole('heading', { name: 'To do' })
    expect(getComputedStyle(rowOf(heading)).minHeight).not.toBe('320px')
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

// jsdom applies no media query, so this reads the rule the chip is given.
function phoneRuleOf(chip: HTMLElement): string {
  const classes = [...chip.classList]
  return (
    [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .filter(text => text.startsWith('@media (max-width:'))
      .find(text => classes.some(name => text.includes(`.${name}{`)))
      ?.replace(/\s/g, '') ?? ''
  )
}

describe('a date chip on a phone', () => {
  it('is written a size up and bare, as the phone designs', async () => {
    renderWithProviders(
      <MetaChip
        icon={<Icon icon={CalendarToday} />}
        tone="plain"
        date
        label="Due Dec 24"
      >
        Dec 24
      </MetaChip>
    )

    const rule = phoneRuleOf(await screen.findByLabelText('Due Dec 24'))
    expect(rule).toContain('font-size:13px')
    expect(rule).toContain('background-color:transparent')
  })
})

// A responsive value's smallest step is emitted from a zero width up.
function xsRuleOf(element: HTMLElement): string {
  const classes = [...element.classList]
  return [...document.querySelectorAll('style')]
    .map(style => style.textContent)
    .filter(text => text.startsWith('@media (min-width:0px)'))
    .filter(text => classes.some(name => text.includes(`.${name}`)))
    .join('')
}

describe('a label', () => {
  it('sets its text on a line as tall as the text, so no descender is cut', async () => {
    renderWithProviders(<LabelChip name="Marketing" />)

    expect(await screen.findByText('Marketing')).toHaveStyle({
      lineHeight: '16px'
    })
  })
})

describe('a removable label on a phone', () => {
  it('is 24 px with a 7 px cross, as the phone task design', async () => {
    renderWithProviders(
      <LabelChip
        name="Marketing"
        color={null}
        remove={{ label: 'Remove Marketing', onClick: () => undefined }}
      />
    )

    const remove = await screen.findByRole('button', {
      name: 'Remove Marketing'
    })
    expect(xsRuleOf(remove)).toContain('width:7px')
    expect(xsRuleOf(remove.parentElement ?? remove)).toContain('height:24px')
  })
})
