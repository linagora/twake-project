import { Box } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { BoardChip } from '@/ds/TaskTable'

const LINE = 'divider'

/** A task of Home's panel: title, key, board, priority and due date. */
export function HomeTaskRow({
  label,
  title,
  taskKey,
  board,
  priority,
  due
}: {
  label: string
  title: ReactNode
  taskKey: string
  board: string
  priority: ReactNode
  due: ReactNode
}): ReactElement {
  return (
    <Box
      component="li"
      aria-label={label}
      sx={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr) auto',
          md: 'minmax(0, 1fr) 56px 118px 44px minmax(80px, auto)'
        },
        alignItems: 'center',
        columnGap: 3,
        minHeight: 40,
        px: 2,
        borderTop: 1,
        borderColor: LINE,
        '&:hover': { bgcolor: 'action.hover' },
        '& .HomeTaskRow-title button': {
          display: 'block',
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontSize: 14,
          textAlign: 'left'
        },
        '& .HomeTaskRow-title button::after': {
          content: '""',
          position: 'absolute',
          inset: 0
        },
        '& .HomeTaskRow-wide': { display: { xs: 'none', md: 'flex' } }
      }}
    >
      <Box className="HomeTaskRow-title" sx={{ minWidth: 0 }}>
        {title}
      </Box>
      <Box
        className="HomeTaskRow-wide"
        sx={{ fontSize: 14, color: 'text.secondary' }}
      >
        {taskKey}
      </Box>
      <Box className="HomeTaskRow-wide">
        <BoardChip name={board} />
      </Box>
      <Box className="HomeTaskRow-wide">{priority}</Box>
      <Box sx={{ display: 'flex' }}>{due}</Box>
    </Box>
  )
}

/** What someone did on a task: who and what, the task, then where and when. */
export function ActivityRow({
  avatar,
  sentence,
  task,
  meta
}: {
  avatar: ReactNode
  sentence: ReactNode
  task: ReactNode
  meta: ReactNode
}): ReactElement {
  return (
    <Box
      component="li"
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        px: 2,
        py: 1.25,
        borderTop: 1,
        borderColor: LINE,
        '&:hover': { bgcolor: 'action.hover' },
        '& a::after': { content: '""', position: 'absolute', inset: 0 }
      }}
    >
      {avatar}
      <Box sx={{ flex: 1, minWidth: 0, '& > span': { display: 'block' } }}>
        <Box component="span" sx={{ fontSize: 14 }} className="u-ellipsis">
          {sentence}
        </Box>
        <Box component="span" sx={{ fontSize: 14 }} className="u-ellipsis">
          {task}
        </Box>
        <Box
          component="span"
          sx={{ mt: 0.25, fontSize: 12, color: 'text.secondary' }}
        >
          {meta}
        </Box>
      </Box>
    </Box>
  )
}
