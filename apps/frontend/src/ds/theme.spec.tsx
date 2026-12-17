import {
  Autocomplete,
  Dialog,
  TextField,
  Typography
} from '@linagora/twake-mui'
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DialogHeader } from '@/ds/DialogHeader'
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

  it('rounds an outlined field by 8 px, as the designs', async () => {
    renderWithProviders(<TextField label="Name" />)

    const field = (await screen.findByRole('textbox', { name: 'Name' }))
      .parentElement
    expect(field).toHaveStyle({ borderRadius: '8px' })
  })

  it('keeps twake-mui’s own field styles beside the 8 px', async () => {
    renderWithProviders(<TextField label="Name" multiline />)

    const field = (await screen.findByRole('textbox', { name: 'Name' }))
      .parentElement
    expect(field).toHaveStyle({ borderRadius: '8px', paddingLeft: '16px' })
  })

  it('rounds an autocomplete by 8 px, keeping twake-mui’s padding', async () => {
    renderWithProviders(
      <Autocomplete
        options={['Alice']}
        renderInput={params => <TextField {...params} label="People" />}
      />
    )

    const field = (await screen.findByRole('combobox', { name: 'People' }))
      .parentElement
    expect(field).toHaveStyle({ borderRadius: '8px', paddingLeft: '16px' })
  })

  it('rounds a dialog by 12 px and titles it in 20 px, as its design', async () => {
    renderWithProviders(
      <Dialog open aria-labelledby="title" size="medium">
        <DialogHeader
          id="title"
          title="Edit label"
          close={{ label: 'Close', onClick: () => undefined }}
        />
      </Dialog>
    )

    const dialog = await screen.findByRole('dialog', { name: 'Edit label' })
    expect(dialog).toHaveStyle({ borderRadius: '12px' })
    expect(screen.getByRole('heading', { name: 'Edit label' })).toHaveStyle({
      fontSize: '20px',
      fontWeight: '600'
    })
  })
})
