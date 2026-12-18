import {
  Autocomplete,
  Dialog,
  DialogContent,
  MenuItem,
  TextField,
  Typography
} from '@linagora/twake-mui'
import { fireEvent, screen } from '@testing-library/react'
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

  // jsdom weighs no selector, so the page's rules are read instead.
  const pageRules = () =>
    [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')

  it('lightens the secondary text to 64 % on a phone only, out of high contrast', async () => {
    renderWithProviders(<TextField label="Name" />)
    await screen.findByRole('textbox', { name: 'Name' })

    expect(pageRules()).toMatch(
      /@media \(max-width:[\d.]+px\)\{:root\[data-theme="light"\]:not\(\[data-contrast="high"\]\)\{--twake-palette-text-secondary:rgba\(66, 66, 68, 0\.64\);/
    )
  })

  it('draws a field other than a small one 44 px high', async () => {
    renderWithProviders(<TextField label="Name" />)

    expect(await screen.findByRole('textbox', { name: 'Name' })).toBeVisible()
    expect(pageRules()).toMatch(
      /\.MuiOutlinedInput-root:not\(\.MuiInputBase-sizeSmall\)[^{]*\.MuiOutlinedInput-input\{padding-top:10\.5px;padding-bottom:10\.5px;\}/
    )
  })

  it('marks the chosen option of a select grey, light and dark', async () => {
    renderWithProviders(<TextField label="Name" />)

    expect(await screen.findByRole('textbox', { name: 'Name' })).toBeVisible()
    expect(pageRules()).toContain(
      '.MuiMenuItem-root.Mui-selected.Mui-selected{background-color:rgba(29,29,31,.08);}'
    )
    expect(pageRules()).toContain(
      ':where([data-theme="dark"]) .MuiMenuItem-root.Mui-selected.Mui-selected{background-color:rgba(255,255,255,.16);}'
    )
  })

  it('opens a select’s options under its field, 8 px down, round 12 px', async () => {
    renderWithProviders(
      <TextField select label="Type" value="text">
        <MenuItem value="text">Text</MenuItem>
      </TextField>
    )

    fireEvent.mouseDown(await screen.findByRole('combobox', { name: 'Type' }))
    const paper = (await screen.findByRole('listbox')).closest('.MuiPaper-root')
    expect(paper).toHaveClass('selectMenu')
    expect(pageRules()).toContain(
      '.MuiPaper-root.selectMenu{margin-top:8px;border-radius:12px;}'
    )
  })

  it('draws an off switch in the design colours, light and dark', async () => {
    renderWithProviders(<TextField label="Name" />)

    expect(await screen.findByRole('textbox', { name: 'Name' })).toBeVisible()
    const off = '.MuiSwitch-switchBase:not(.Mui-checked):not(.Mui-disabled)'
    expect(pageRules()).toContain(
      `${off}+.MuiSwitch-track{background-color:#E1E3E6;}`
    )
    expect(pageRules()).toContain(
      ':where([data-theme="dark"]) .MuiSwitch-switchBase:not(.Mui-disabled) .switchThumb{background-color:#4E5052;}'
    )
  })

  it('draws a switch 40 by 24 px with an 18 px thumb that travels 16 px', async () => {
    renderWithProviders(<TextField label="Name" />)

    expect(await screen.findByRole('textbox', { name: 'Name' })).toBeVisible()
    expect(pageRules()).toContain(
      '.MuiSwitch-sizeMedium .MuiSwitch-track{width:40px;height:24px;}'
    )
    expect(pageRules()).toMatch(
      /\.MuiSwitch-sizeMedium \.MuiSwitch-switchBase\.Mui-checked\{[^}]*;transform:translateX\(16px\);\}/
    )
    expect(pageRules()).toContain(
      '.MuiSwitch-sizeMedium .MuiSwitch-switchBase .switchThumb{width:18px;height:18px;}'
    )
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

  it('closes a full screen dialog from its start, under a line', async () => {
    renderWithProviders(
      <Dialog open fullScreen aria-labelledby="page">
        <DialogHeader
          id="page"
          title="New template"
          close={{ label: 'Close', onClick: () => undefined, back: true }}
        />
        <DialogContent>Text</DialogContent>
      </Dialog>
    )

    await screen.findByText('Text')
    const css = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    expect(css).toMatch(
      /\.MuiDialog-paperFullScreen>\.css-[\w-]+,\.MuiDialog-paperFullScreen>form>\.css-[\w-]+\{[^}]*;flex-direction:row-reverse;height:56px;[^}]*border-bottom:1px solid/
    )
  })

  it('docks a dialog to the bottom of a phone, at the phone layout breakpoint, as a sheet with a grab handle', async () => {
    renderWithProviders(
      <Dialog open size="medium">
        <p>Body</p>
      </Dialog>
    )
    await screen.findByRole('dialog')

    const styles = [...document.querySelectorAll('style')]
      .map(style => style.textContent)
      .join('')
    const phone = [
      ...styles.matchAll(/@media \(max-width:\s*543\.95px\)\{(.*?)\}\}/gs)
    ]
      .map(block => block[1])
      .find(block => block?.includes('align-items:flex-end'))
    expect(phone).toMatch(/\.MuiDialog-container\{[^}]*;align-items:flex-end;/)
    expect(phone).toMatch(/border-radius:16px 16px 0 0/)
    expect(phone).toMatch(/::before\{content:"";display:block;/)
    expect(phone).toMatch(
      /\.MuiDialogActions-root \.MuiButton-root\.MuiButton-root\{[^}]*flex:none;[^}]*min-height:44px;/
    )
  })
})
