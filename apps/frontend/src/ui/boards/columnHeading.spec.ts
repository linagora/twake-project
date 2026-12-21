import { describe, expect, it } from 'vitest'

import type { Section } from '@/domain/board'
import { columnHeading } from '@/ui/boards/columnHeading'

const section = (category: Section['category']) =>
  ({ id: 's', name: 'Doing', position: 0, category }) as Section

describe('columnHeading', () => {
  it('tints a started section as in progress and a completed one as done', () => {
    expect(
      columnHeading({ name: 'Doing', section: section('started') })
    ).toEqual({
      title: 'Doing',
      tone: 'progress'
    })
    expect(
      columnHeading({ name: 'Done', section: section('completed') }).tone
    ).toBe('done')
  })

  it('keeps a to do section and the tasks with no section grey', () => {
    expect(
      columnHeading({ name: 'To do', section: section('unstarted') }).tone
    ).toBe('neutral')
    expect(columnHeading({ name: 'No section' }).tone).toBe('neutral')
  })
})
