import { fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DockedComposer } from '@/ds/DockedComposer'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderWithProviders } from '@/testing/renderWithProviders'

function renderComposer(
  open: boolean,
  onOpen = vi.fn(),
  onSend = vi.fn()
): void {
  renderWithProviders(
    <DockedComposer
      label="Comment"
      placeholder="Write a comment, @ to mention"
      open={open}
      onOpen={onOpen}
      avatar={<span>AM</span>}
      send={{ label: 'Send', disabled: false, onSend }}
    >
      <textarea aria-label="Comment" />
    </DockedComposer>
  )
}

describe('a docked comment box', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows its send button resting beside the prompt and opens on a tap', async () => {
    phoneScreen()
    const onOpen = vi.fn()
    renderComposer(false, onOpen)

    const prompt = await screen.findByRole('button', {
      name: 'Write a comment, @ to mention'
    })
    expect(prompt.querySelectorAll('[aria-hidden] svg')).toHaveLength(1)

    fireEvent.click(prompt)

    expect(onOpen).toHaveBeenCalled()
  })

  it('writes as a chat once open: the writer, the text, a round send', async () => {
    phoneScreen()
    const onSend = vi.fn()
    renderComposer(true, vi.fn(), onSend)

    expect(await screen.findByText('AM')).toBeVisible()
    expect(screen.getByRole('textbox', { name: 'Comment' })).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSend).toHaveBeenCalled()
  })
})
