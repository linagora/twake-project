import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

// Vitest runs from apps/frontend
const page = readFileSync(resolve('index.html'), 'utf8')

describe('the sign-in screen', () => {
  it('gives a phone a 24px title and 44px buttons, as its design', () => {
    const phone = /@media \(max-width: 543\.95px\) \{([\s\S]*?)\n {6}\}/.exec(
      page
    )?.[1]
    expect(phone).toMatch(/\.splash-title \{[^}]*font-size: 24px;/)
    expect(phone).toMatch(
      /\.splash-actions \.MuiButton-root \{[^}]*height: 44px;/
    )
  })
})
