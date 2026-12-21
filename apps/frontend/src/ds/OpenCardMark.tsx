import { GlobalStyles } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

// One rule for the card whose task is open: the cards themselves do not
// render again when a task opens or closes.
export function OpenCardMark({
  taskKey
}: {
  taskKey: string | null
}): ReactElement | null {
  if (taskKey === null) return null
  return (
    <GlobalStyles
      styles={theme => ({
        [`article[data-task="${CSS.escape(taskKey)}"]`]: {
          borderColor: theme.vars.palette.primary.main,
          boxShadow: `0 0 0 1px ${theme.vars.palette.primary.main}`,
          // Outranks the card's own :hover, which clears its border.
          '&:hover': {
            borderColor: theme.vars.palette.primary.main,
            boxShadow: `0 0 0 1px ${theme.vars.palette.primary.main}, ${theme.vars.shadows[2]}`
          }
        }
      })}
    />
  )
}
