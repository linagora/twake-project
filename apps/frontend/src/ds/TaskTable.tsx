import { Bottom, CalendarToday, Right } from '@linagora/twake-icons'
import { Box, ButtonBase, Typography } from '@linagora/twake-mui'
import { useId, useState, type ReactElement, type ReactNode } from 'react'

import { AddButton } from '@/ds/AddButton'
import { toned } from '@/ds/Columns'
import { useContrast } from '@/ds/contrast'
import { GroupCount } from '@/ds/GroupCount'
import { Icon } from '@/ds/Icon'

// A table wide enough lines the facts up in columns after the title; a
// narrower one puts them on a second line under it.
const COLUMNS = '@container table (min-width: 52rem)'
const STACKED = '@container table (width < 52rem)'

export function TaskTable({ children }: { children: ReactNode }): ReactElement {
  return <Box sx={{ container: 'table / inline-size' }}>{children}</Box>
}

export function TaskTableGroup({
  label,
  detail,
  count,
  tone,
  add,
  action,
  children
}: {
  label: string
  /** Lighter text after the label. */
  detail?: string | undefined
  count: number
  tone?: 'error' | undefined
  /** The "+" at the end of the group's header. */
  add?: { label: string; onClick: () => void } | undefined
  action?: ReactNode
  children: ReactNode
}): ReactElement {
  const [expanded, setExpanded] = useState(true)
  const id = useId()
  return (
    <Box
      component="section"
      aria-label={detail ? `${label} ${detail}` : label}
      sx={theme => ({
        mb: 1.5,
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'background.paper',
        // A phone lists its tasks open, from edge to edge, without the card
        // a run of independent items does not need.
        [theme.breakpoints.down('sm')]: {
          mx: -2,
          border: 0,
          borderRadius: 0,
          bgcolor: 'transparent'
        },
        [COLUMNS]: { mb: 2, border: 0, borderRadius: 0, bgcolor: 'transparent' }
      })}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          minHeight: 44,
          px: 1.5,
          borderBottom: expanded ? 1 : 0,
          borderColor: 'divider',
          [COLUMNS]: {
            minHeight: 48,
            px: 0,
            borderBottom: 1,
            borderColor: 'divider'
          }
        }}
      >
        <Typography
          variant="subtitle1"
          component="h2"
          sx={{ flex: 1, fontSize: 15, [COLUMNS]: { fontSize: 16 } }}
        >
          <ButtonBase
            aria-expanded={expanded}
            aria-controls={`${id}-rows`}
            aria-labelledby={`${id}-label`}
            aria-describedby={`${id}-count`}
            onClick={() => {
              setExpanded(shown => !shown)
            }}
            sx={{
              gap: '6px',
              px: 0.5,
              py: 0.5,
              borderRadius: 1,
              font: 'inherit',
              fontWeight: 500,
              color: tone === 'error' ? 'error.main' : 'text.primary',
              '&:hover': { bgcolor: 'action.hover' }
            }}
          >
            <Box
              component="span"
              sx={{ display: 'flex', color: 'text.secondary' }}
            >
              <Icon icon={expanded ? Bottom : Right} size={12} />
            </Box>
            {tone === 'error' && (
              <Box
                component="span"
                className="TaskTableGroup-late"
                sx={{ display: 'flex', [COLUMNS]: { display: 'none' } }}
              >
                <Icon icon={CalendarToday} size={14} />
              </Box>
            )}
            <span id={`${id}-label`}>
              {label}
              {detail && (
                <>
                  {' '}
                  <Box
                    component="span"
                    // The phone design writes the group's date as its day.
                    sx={{
                      [COLUMNS]: { fontWeight: 400, color: 'text.secondary' }
                    }}
                  >
                    {detail}
                  </Box>
                </>
              )}
            </span>
            <GroupCount
              id={`${id}-count`}
              count={count}
              columns={COLUMNS}
              late={tone === 'error'}
              tinted={!action}
            />
          </ButtonBase>
        </Typography>
        {action}
        {add && <AddButton label={add.label} onClick={add.onClick} />}
      </Box>
      {/* Folded rows stay mounted: the open task's panel is drawn from its row. */}
      <Box
        component="ul"
        id={`${id}-rows`}
        hidden={!expanded}
        sx={{ m: 0, p: 0 }}
      >
        {children}
      </Box>
    </Box>
  )
}

/**
 * A task as one line of the table. `actions` show on hover and on focus, and
 * always on a screen without hover. A narrow table draws it as the phone
 * design does: `lead` before it, the title, the key and board under it, then
 * its labels and chips, and the people at the end of the first line.
 */
export function TaskTableRow({
  label,
  title,
  note,
  labels,
  lead,
  done = false,
  taskKey,
  board,
  subtasks,
  priority,
  due,
  people,
  actions
}: {
  label: string
  title: ReactNode
  /** A line under the title, as the parent of a sub-task. */
  note?: ReactNode
  labels?: ReactNode
  lead?: ReactNode
  done?: boolean
  taskKey: string
  board: string
  subtasks: ReactNode
  priority: ReactNode
  due: ReactNode
  people: ReactNode
  actions?: ReactNode
}): ReactElement {
  const { high } = useContrast()
  // An empty cell keeps its column in the table, but no gap on a phone.
  const cell = (content: ReactNode, className?: string) => (
    <Box
      className={className}
      sx={{
        display: 'flex',
        alignItems: 'center',
        minWidth: 0,
        '&:empty': { display: 'none' },
        [COLUMNS]: { '&:empty': { display: 'flex' } }
      }}
    >
      {content}
    </Box>
  )
  return (
    <Box
      component="li"
      aria-label={label}
      sx={theme => ({
        position: 'relative',
        listStyle: 'none',
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr) auto',
        alignItems: 'start',
        columnGap: 1.5,
        minHeight: 48,
        px: 2,
        py: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 0 },
        // The title, its lines and the chips flow in one box.
        '& .TaskTableRow-body': {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: 0.75,
          rowGap: 0.75,
          minWidth: 0
        },
        '& .TaskTableRow-title, & .TaskTableRow-labels, & .TaskTableRow-cells':
          { display: 'contents' },
        '& .TaskTableRow-note, & .TaskTableRow-meta': { flexBasis: '100%' },
        '& .TaskTableRow-meta': { order: 1, mt: -0.5 },
        '& .TaskTableRow-labels > *': { order: 2 },
        '& .TaskTableRow-cells > *': { order: 3 },
        '& .TaskTableRow-key, & .TaskTableRow-board': { display: 'none' },
        '& .TaskTableRow-subtasks': { order: 4 },
        '& .TaskTableRow-actions': { order: 5, opacity: 0 },
        '& .TaskTableRow-people': { gridColumn: 3 },
        // A list's phone design keeps an ordinary date on a grey chip, where
        // a board card's is bare.
        [STACKED]: {
          '& .MetaChip-plainDate': {
            ...toned(theme, 'plain', high),
            color: 'text.secondary'
          }
        },
        '&:hover, &:focus-within': { bgcolor: 'action.hover' },
        '&:hover .TaskTableRow-actions, &:focus-within .TaskTableRow-actions': {
          opacity: 1
        },
        '@media (hover: none)': {
          '& .TaskTableRow-actions': { opacity: 1 }
        },
        '& .TaskTableRow-title button': {
          display: 'block',
          flex: '0 1 auto',
          minWidth: 0,
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'normal',
          textDecoration: 'inherit'
        },
        // The due date's column fits a date with its year; the actions sit
        // over the end of the title's column.
        [COLUMNS]: {
          gridTemplateColumns:
            'minmax(0, 1fr) 56px 112px 48px 44px 112px minmax(48px, auto)',
          alignItems: 'center',
          columnGap: 2.5,
          minHeight: 44,
          pl: 3,
          pr: 1.5,
          py: 0.5,
          '&, &:last-of-type': { borderBottom: 1, borderColor: 'divider' },
          '& .TaskTableRow-lead, & .TaskTableRow-meta': { display: 'none' },
          '& .TaskTableRow-body': { display: 'contents' },
          '& .TaskTableRow-title': {
            display: 'flex',
            gridColumn: 1,
            gridRow: 1
          },
          '& .TaskTableRow-title button': {
            whiteSpace: 'nowrap',
            fontSize: 14
          },
          '& .TaskTableRow-labels > span': {
            flex: 'none',
            height: 24,
            px: 1,
            borderRadius: 1,
            fontSize: 13,
            fontWeight: 400
          },
          '& .TaskTableRow-cells > *': { order: 0 },
          '& .TaskTableRow-key': { display: 'block' },
          '& .TaskTableRow-board': { display: 'flex' },
          '& .TaskTableRow-people': { gridColumn: 'auto', order: 0 },
          '& .TaskTableRow-actions': {
            gridColumn: 1,
            gridRow: 1,
            justifySelf: 'end',
            order: 0
          },
          // Room for the shown actions, so the title ellipsises before them
          // instead of running under.
          '&:has(.TaskTableRow-actions:not(:empty)):is(:hover, :focus-within) .TaskTableRow-title':
            { pr: 11 },
          '@media (hover: none)': {
            '&:has(.TaskTableRow-actions:not(:empty)) .TaskTableRow-title': {
              pr: 11
            }
          }
        },
        '& .TaskTableRow-title button::after': {
          content: '""',
          position: 'absolute',
          inset: 0
        },
        '& .TaskTableRow-title button:focus-visible': { outline: 'none' },
        '&:has(.TaskTableRow-title button:focus-visible)': {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: -2
        },
        '& .TaskTableRow-lead, & .TaskTableRow-actions, & [role=img]': {
          position: 'relative',
          zIndex: 1
        }
      })}
    >
      {lead && <Box className="TaskTableRow-lead">{lead}</Box>}
      <Box
        className="TaskTableRow-body"
        sx={{ gridColumn: lead ? 2 : '1 / 3' }}
      >
        <Box
          className="TaskTableRow-title"
          sx={{
            minWidth: 0,
            alignItems: 'center',
            gap: 1,
            typography: 'body1',
            color: done ? 'text.secondary' : 'text.primary',
            textDecoration: done ? 'line-through' : 'none'
          }}
        >
          {title}
          {note && <span className="TaskTableRow-note">{note}</span>}
          {labels && <span className="TaskTableRow-labels">{labels}</span>}
        </Box>
        <Typography
          className="TaskTableRow-meta"
          variant="caption"
          color="textSecondary"
          noWrap
        >
          {`${taskKey} · ${board}`}
        </Typography>
        <Box className="TaskTableRow-cells">
          <Typography
            className="TaskTableRow-key"
            variant="body2"
            color="textSecondary"
            noWrap
          >
            {taskKey}
          </Typography>
          {cell(<BoardChip name={board} />, 'TaskTableRow-board')}
          {cell(subtasks, 'TaskTableRow-subtasks')}
          {cell(priority)}
          {cell(due)}
          <Box
            className="TaskTableRow-actions"
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              ml: 'auto',
              // A narrow table has no room for them: the task's panel has them.
              [STACKED]: { display: 'none' }
            }}
          >
            {actions}
          </Box>
        </Box>
      </Box>
      {cell(people, 'TaskTableRow-people')}
    </Box>
  )
}

export function BoardChip({ name }: { name: string }): ReactElement {
  return (
    <Typography
      variant="caption"
      noWrap
      sx={{
        display: 'block',
        boxSizing: 'border-box',
        width: '100%',
        height: 24,
        px: 1,
        borderRadius: 1,
        fontSize: 13,
        lineHeight: '24px',
        color: 'text.primary',
        bgcolor: 'action.hover'
      }}
    >
      {name}
    </Typography>
  )
}
