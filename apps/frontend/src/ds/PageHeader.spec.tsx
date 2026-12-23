import { ToggleButton } from '@linagora/twake-mui'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  PageTitle,
  SegmentedToggleGroup,
  ViewToggleGroup
} from '@/ds/PageHeader'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('ViewToggleGroup', () => {
  it('lightens its dark track over the page, as its design', async () => {
    renderWithProviders(
      <ViewToggleGroup exclusive value="due" aria-label="Group by">
        <ToggleButton value="due">Due date</ToggleButton>
        <ToggleButton value="board">Board</ToggleButton>
      </ViewToggleGroup>
    )

    const group = await screen.findByRole('group', { name: 'Group by' })
    const classes = [...group.classList]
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
    expect(getComputedStyle(group).padding).toBe('4px')
  })

  it('keeps an icon button its width once a click has left its ripple', async () => {
    renderWithProviders(
      <ViewToggleGroup exclusive value="list" aria-label="Layout">
        <ToggleButton value="list" aria-label="List">
          <svg />
          <span className="MuiTouchRipple-root" />
        </ToggleButton>
        <ToggleButton value="month">Month</ToggleButton>
      </ViewToggleGroup>
    )

    const icon = await screen.findByRole('button', { name: 'List' })
    expect(getComputedStyle(icon).paddingLeft).toBe('0px')
    expect(
      getComputedStyle(screen.getByRole('button', { name: 'Month' }))
        .paddingLeft
    ).toBe('14px')
  })
})

describe('SegmentedToggleGroup', () => {
  it('sets its spans 32 px high in regular 13 px, as the phone design', async () => {
    renderWithProviders(
      <SegmentedToggleGroup exclusive value="7" aria-label="Span">
        <ToggleButton value="7">7 days</ToggleButton>
        <ToggleButton value="14">14 days</ToggleButton>
      </SegmentedToggleGroup>
    )

    for (const name of ['7 days', '14 days']) {
      expect(await screen.findByRole('button', { name })).toHaveStyle({
        height: '32px',
        fontSize: '13px',
        fontWeight: '400'
      })
    }
  })
})

describe('PageTitle', () => {
  it('titles a page 22 px semibold on a phone, as every phone page design', async () => {
    renderWithProviders(
      <PageTitle variant="h3" component="h1">
        Today
      </PageTitle>
    )
    await screen.findByRole('heading', { name: 'Today' })

    const styles = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    const phone =
      /@media \(max-width:[\d.]+px\)\{[^}]*\.MuiTypography-h3\{([^}]*)\}/.exec(
        styles
      )?.[1]
    for (const rule of [
      'font-size:22px;',
      'font-weight:600;',
      'line-height:1.167;'
    ])
      expect(phone).toContain(rule)
  })
})
