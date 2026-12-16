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
          xs: 'minmax(0, 1fr)',
          md: 'minmax(0, 1fr) 56px 118px 44px minmax(80px, auto)'
        },
        alignItems: 'center',
        columnGap: 3,
        rowGap: 0.75,
        minHeight: 40,
        px: 2,
        py: { xs: 1.25, md: 0 },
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
        '& .HomeTaskRow-wide': { display: { xs: 'none', md: 'flex' } },
        '& .HomeTaskRow-facts': { display: { xs: 'flex', md: 'none' } }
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
      <Box className="HomeTaskRow-wide">{due}</Box>
      {/* A phone puts the facts on a line under the title. */}
      <Box
        className="HomeTaskRow-facts"
        sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}
      >
        {priority}
        {due}
        <Box
          component="span"
          className="u-ellipsis"
          sx={{ fontSize: 12, color: 'text.secondary' }}
        >
          {`${taskKey} · ${board}`}
        </Box>
      </Box>
    </Box>
  )
}

/** What someone did on a task: who and what, the task, then where and when. */
export function ActivityRow({
  avatar,
  who,
  sentence,
  task,
  meta
}: {
  avatar: ReactNode
  /** The start of the sentence that names who acted, set in bold. */
  who?: string | undefined
  sentence: string
  task: ReactNode
  meta: ReactNode
}): ReactElement {
  const named = who !== undefined && sentence.startsWith(who)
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
          {named ? (
            <>
              <Box component="strong" sx={{ fontWeight: 500 }}>
                {who}
              </Box>
              {sentence.slice(who.length)}
            </>
          ) : (
            sentence
          )}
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
