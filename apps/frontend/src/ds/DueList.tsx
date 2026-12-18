import { Bottom, Right } from '@linagora/twake-icons'
import { Box, ButtonBase, Typography } from '@linagora/twake-mui'
import { useId, type ReactElement, type ReactNode } from 'react'

import { Icon } from '@/ds/Icon'
import { COVER_RADIUS } from '@/ds/Pictures'
import { BoardChip } from '@/ds/TaskTable'

export interface DueGroup {
  label: string
  count: number
  late: boolean
}

/**
 * A card listing the tasks that need the person now, under a header that
 * folds it to that header line. `summary` names the card and its header.
 */
export function DueList({
  summary,
  groups,
  folded,
  onFold,
  preview,
  narrow,
  children
}: {
  summary: string
  groups: DueGroup[]
  folded: boolean
  onFold: (folded: boolean) => void
  /** Shown at the end of the folded header. */
  preview?: string | undefined
  narrow: boolean
  children: ReactNode
}): ReactElement {
  const id = useId()
  return (
    <Box
      component="section"
      aria-label={summary}
      sx={theme => ({
        mb: 3,
        border: 1,
        borderColor: 'divider',
        borderRadius: COVER_RADIUS,
        overflow: 'hidden',
        // A phone lists them open, from edge to edge, as the agenda.
        [theme.breakpoints.down('sm')]: { mx: -2, border: 0, borderRadius: 0 }
      })}
    >
      <Typography component="h2" variant="subtitle1">
        <ButtonBase
          aria-expanded={!folded}
          aria-controls={id}
          aria-label={summary}
          onClick={() => {
            onFold(!folded)
          }}
          sx={{
            width: '100%',
            height: 48,
            pl: narrow ? 1.5 : 2,
            pr: 2,
            gap: narrow ? 1.5 : 2,
            justifyContent: 'flex-start',
            font: 'inherit',
            fontWeight: 500,
            color: 'text.primary',
            textAlign: 'left',
            '&:hover': { bgcolor: 'action.hover' }
          }}
        >
          <Box
            component="span"
            sx={{ display: 'flex', flex: 'none', color: 'text.secondary' }}
          >
            <Icon icon={folded ? Right : Bottom} size={12} />
          </Box>
          {groups.map(group => (
            <Box
              key={group.label}
              component="span"
              sx={{
                display: 'flex',
                flex: 'none',
                alignItems: 'center',
                gap: 0.75,
                color: group.late ? 'error.main' : undefined
              }}
            >
              {group.label}
              <Box
                component="span"
                sx={theme => ({
                  display: 'inline-grid',
                  placeItems: 'center',
                  minWidth: 20,
                  height: 20,
                  px: 0.75,
                  borderRadius: 10,
                  typography: 'caption',
                  fontWeight: 500,
                  lineHeight: 1,
                  bgcolor: group.late
                    ? theme.alpha(theme.vars.palette.error.main, 0.12)
                    : 'action.selected'
                })}
              >
                {group.count}
              </Box>
            </Box>
          ))}
          {folded && preview && (
            <Typography
              component="span"
              variant="body2"
              color="textSecondary"
              noWrap
              sx={{ ml: 'auto', minWidth: 0 }}
            >
              {preview}
            </Typography>
          )}
        </ButtonBase>
      </Typography>
      {/* Folded rows stay mounted: the open task's panel is drawn from its row. */}
      <Box component="ul" id={id} hidden={folded} sx={{ m: 0, p: 0 }}>
        {children}
      </Box>
    </Box>
  )
}

/** The `title` holds a button, which the whole row opens. */
export function DueRow({
  label,
  title,
  taskKey,
  boardName,
  priority,
  due,
  people,
  narrow
}: {
  label: string
  title: ReactNode
  taskKey: string
  boardName: string
  priority: ReactNode
  due: ReactNode
  people: ReactNode
  narrow: boolean
}): ReactElement {
  const titleBox = (
    <Box className="DueRow-title" sx={{ minWidth: 0 }}>
      {title}
    </Box>
  )
  return (
    <Box
      component="li"
      aria-label={label}
      sx={theme => ({
        position: 'relative',
        listStyle: 'none',
        borderTop: 1,
        borderColor: 'divider',
        '&:hover, &:focus-within': { bgcolor: 'action.hover' },
        '& .DueRow-title button': {
          display: 'block',
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          textAlign: 'left'
        },
        '& .DueRow-title button::after': {
          content: '""',
          position: 'absolute',
          inset: 0
        },
        '& .DueRow-title button:focus-visible': { outline: 'none' },
        '&:has(.DueRow-title button:focus-visible)': {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: -2
        },
        '& [role=img]': { position: 'relative', zIndex: 1 },
        ...(narrow
          ? {
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              py: 1.25,
              pl: 5,
              pr: 2
            }
          : {
              display: 'grid',
              gridTemplateColumns:
                'minmax(0, 1fr) 3.5rem 7.5rem 2.75rem 5.5rem',
              alignItems: 'center',
              columnGap: 3,
              minHeight: 40,
              pl: 6,
              pr: 2
            })
      })}
    >
      {narrow ? (
        <>
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.75
            }}
          >
            {titleBox}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              {priority}
              {due}
              <Typography variant="caption" color="textSecondary" noWrap>
                {`${taskKey} · ${boardName}`}
              </Typography>
            </Box>
          </Box>
          {people}
        </>
      ) : (
        <>
          {titleBox}
          <Typography variant="body2" color="textSecondary" noWrap>
            {taskKey}
          </Typography>
          <Box sx={{ minWidth: 0 }}>
            <BoardChip name={boardName} />
          </Box>
          <div>{priority}</div>
          <div>{due}</div>
        </>
      )}
    </Box>
  )
}
