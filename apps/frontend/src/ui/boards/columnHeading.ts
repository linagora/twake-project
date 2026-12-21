import type { Section } from '@/domain/board'
import type { ColumnTone } from '@/ds/Columns'

const TONES: Partial<Record<Section['category'], ColumnTone>> = {
  started: 'progress',
  completed: 'done'
}

/** A column's title, and the tone its section's status gives it. */
export const columnHeading = (column: {
  name: string
  section?: Section
}): { title: string; tone: ColumnTone } => ({
  title: column.name,
  tone: (column.section && TONES[column.section.category]) ?? 'neutral'
})
