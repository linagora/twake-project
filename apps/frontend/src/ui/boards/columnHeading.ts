import type { Section } from '@/domain/board'
import type { ColumnTone } from '@/ds/Columns'

const TONES: Partial<Record<Section['category'], ColumnTone>> = {
  started: 'progress',
  completed: 'done'
}

/** The tone a section's status gives it; neutral without a section. */
export const sectionTone = (section: Section | undefined): ColumnTone =>
  (section && TONES[section.category]) ?? 'neutral'

/** A column's title, and the tone its section's status gives it. */
export const columnHeading = (column: {
  name: string
  section?: Section
}): { title: string; tone: ColumnTone } => ({
  title: column.name,
  tone: sectionTone(column.section)
})
