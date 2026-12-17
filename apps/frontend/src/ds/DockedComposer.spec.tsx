import { fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DockedComposer } from '@/ds/DockedComposer'
import { phoneScreen } from '@/testing/phoneScreen'
import { renderWithProviders } from '@/testing/renderWithProviders'

describe('a docked comment box', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows its send button resting beside the prompt and opens on a tap', async () => {
    phoneScreen()
    const onOpen = vi.fn()
    renderWithProviders(
      <DockedComposer
        label="Comment"
        placeholder="Write a comment, @ to mention"
        open={false}
        onOpen={onOpen}
      >
        <textarea aria-label="Comment" />
      </DockedComposer>
    )

    const prompt = await screen.findByRole('button', {
      name: 'Write a comment, @ to mention'
    })
    expect(prompt.querySelectorAll('[aria-hidden] svg')).toHaveLength(1)

    fireEvent.click(prompt)

    expect(onOpen).toHaveBeenCalled()
  })
})
