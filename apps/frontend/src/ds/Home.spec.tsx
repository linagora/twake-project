import { screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'

import { CountLinks, HomePanel } from '@/ds/Home'
import { renderWithProviders } from '@/testing/renderWithProviders'

function FakeLink({
  to,
  children,
  ...props
}: {
  to: string
  children?: ReactNode
}) {
  return (
    <a href={to} {...props}>
      {children}
    </a>
  )
}

describe('Home', () => {
  it('links each count to its page', async () => {
    renderWithProviders(
      <CountLinks
        label="At a glance"
        linkComponent={FakeLink}
        counts={[{ label: 'Due today', value: 2, to: '/today' }]}
      />
    )

    expect(
      within(
        await screen.findByRole('list', { name: 'At a glance' })
      ).getByRole('link', { name: /^Due today\s*2$/ })
    ).toHaveAttribute('href', '/today')
  })

  it('titles a panel and links it to its whole page', async () => {
    renderWithProviders(
      <HomePanel
        title="Up next"
        more={{ label: 'My tasks', to: '/mine' }}
        linkComponent={FakeLink}
      >
        <li>Logo</li>
      </HomePanel>
    )

    const panel = within(await screen.findByRole('region', { name: 'Up next' }))
    expect(panel.getByRole('link', { name: 'My tasks' })).toHaveAttribute(
      'href',
      '/mine'
    )
    expect(panel.getByRole('listitem')).toHaveTextContent('Logo')
  })
})
