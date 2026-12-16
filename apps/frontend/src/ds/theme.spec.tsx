import { Typography } from '@linagora/twake-mui'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PageTitle } from '@/ds/PageHeader'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('theme', () => {
  it('sets running text and captions regular, and page titles medium', async () => {
    renderWithProviders(
      <>
        <Typography variant="body2">Body</Typography>
        <Typography variant="caption">Caption</Typography>
        <PageTitle variant="h3">Title</PageTitle>
      </>
    )

    const weight = (text: string) =>
      getComputedStyle(screen.getByText(text)).fontWeight
    expect(await screen.findByText('Body')).toBeInTheDocument()
    expect(weight('Body')).toBe('400')
    expect(weight('Caption')).toBe('400')
    expect(weight('Title')).toBe('500')
  })
})
