import { Box } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

/** A task group's count, beside its name in a table's group header. */
export function GroupCount({
  id,
  count,
  columns,
  late,
  tinted
}: {
  id: string
  count: number
  /** The container query under which the table lines its facts up. */
  columns: string
  late: boolean
  /** A late group's count is tinted, but clear beside its action. */
  tinted: boolean
}): ReactElement {
  return (
    <Box
      component="span"
      id={id}
      sx={theme => ({
        display: 'inline-grid',
        placeItems: 'center',
        minWidth: 20,
        height: 20,
        px: 0.625,
        boxSizing: 'border-box',
        borderRadius: 10,
        fontSize: 12,
        fontWeight: 400,
        lineHeight: 1,
        color: 'text.primary',
        bgcolor: 'action.selected',
        [columns]: {
          minWidth: 16,
          height: 16,
          px: 0.5,
          borderRadius: 8,
          fontSize: 11,
          color: late ? 'error.main' : 'text.secondary',
          bgcolor: !late
            ? 'action.selected'
            : tinted
              ? theme.alpha(theme.vars.palette.error.main, 0.08)
              : 'transparent',
          ...(late &&
            tinted &&
            theme.applyStyles('dark', {
              bgcolor: theme.alpha(theme.vars.palette.error.main, 0.16)
            }))
        }
      })}
    >
      {count}
    </Box>
  )
}
