import { Paper, Typography } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

/**
 * The row under the pointer while it is dragged: its key and title on a
 * sheet as wide as they are, as Twake Drive shows a file being moved.
 */
export function ListDragPreview({
  taskKey,
  title
}: {
  taskKey: string
  title: string
}): ReactElement {
  return (
    <Paper
      elevation={8}
      className="u-flex u-flex-items-center u-p-half"
      sx={{
        width: 'fit-content',
        maxWidth: 'min(16rem, 60vw)',
        gap: 1,
        cursor: 'grabbing'
      }}
    >
      <Typography
        variant="caption"
        color="textSecondary"
        noWrap
        sx={{ flexShrink: 0 }}
      >
        {taskKey}
      </Typography>
      <Typography variant="body2" noWrap>
        {title}
      </Typography>
    </Paper>
  )
}
