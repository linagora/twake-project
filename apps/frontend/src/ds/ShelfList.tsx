import { Box, Checkbox, Tooltip, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { tonal } from '@/ds/SettingsSection'

// Room for Restore and Delete for good side by side.
const WHEN_AND_ACTION = '11rem 9.5rem'
const SELECT = '1.5rem'

// Wide screens line every row up in columns; phones show each row as a card,
// its title, then its facts, then when and the action under a line.
function shelfGrid(selectable: boolean) {
  return {
    display: 'grid',
    alignItems: 'center',
    columnGap: 2,
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr) auto',
      md: `${selectable ? `${SELECT} ` : ''}5rem minmax(0, 1fr) 6rem 4rem 10rem ${WHEN_AND_ACTION}`
    },
    px: { xs: '14px', md: 1.5 }
  } as const
}

const rowLook = (selected: boolean) =>
  ({
    position: 'relative',
    listStyle: 'none',
    borderStyle: 'solid',
    borderWidth: { xs: '1px', md: '0 0 1px' },
    borderColor: 'divider',
    borderRadius: { xs: '12px', md: 0 },
    bgcolor: selected ? 'action.selected' : undefined,
    transition: 'background-color 120ms',
    '&:hover, &:focus-within': {
      bgcolor: selected ? 'action.selected' : 'action.hover'
    },
    // The link of the title covers the row; these stay above it.
    '& .ShelfRow-above': { position: 'relative', zIndex: 1 }
  }) as const

export function ShelfHeading({
  id,
  children
}: {
  id: string
  children: ReactNode
}): ReactElement {
  return (
    <Typography
      id={id}
      variant="subtitle2"
      component="h2"
      color="textSecondary"
      sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 40 }}
    >
      {children}
    </Typography>
  )
}

export function ShelfHeader({
  columns,
  selectable = false
}: {
  columns: [string, string, string, string, string]
  selectable?: boolean
}): ReactElement {
  return (
    <Box
      aria-hidden
      sx={{
        ...shelfGrid(selectable),
        display: { xs: 'none', md: 'grid' },
        py: 1,
        borderBottom: 1,
        borderColor: 'divider'
      }}
    >
      {selectable && <span />}
      {columns.map((column, index) => (
        <Typography
          key={index}
          variant="caption"
          color="textSecondary"
          sx={{ gridColumn: index === 0 ? 'span 2' : undefined }}
        >
          {column}
        </Typography>
      ))}
    </Box>
  )
}

export function ShelfList({
  label,
  children
}: {
  label: string
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        m: 0,
        p: 0,
        display: { xs: 'flex', md: 'block' },
        flexDirection: 'column',
        gap: 1.5
      }}
    >
      {children}
    </Box>
  )
}

/** The check box of a row, on wide screens. */
export function ShelfSelect({
  label,
  checked,
  onToggle
}: {
  label: string
  checked: boolean
  onToggle: () => void
}): ReactElement {
  return (
    <Box
      className="ShelfRow-above"
      sx={{ display: { xs: 'none', md: 'flex' }, ml: -1 }}
    >
      <Checkbox
        size="small"
        checked={checked}
        slotProps={{ input: { 'aria-label': label } }}
        onChange={onToggle}
      />
    </Box>
  )
}

export function ShelfRow({
  label,
  select,
  selected = false,
  taskKey,
  title,
  people,
  priority,
  labels,
  when,
  action
}: {
  label: string
  select?: ReactNode
  selected?: boolean
  taskKey: string
  title: ReactNode
  people: ReactNode
  priority: ReactNode
  labels: ReactNode
  when: ReactNode
  action: ReactNode
}): ReactElement {
  return (
    <Box
      component="li"
      aria-label={label}
      sx={{
        ...shelfGrid(select !== undefined),
        ...rowLook(selected),
        minHeight: 52,
        py: { xs: '14px', md: 0.75 },
        rowGap: { xs: 1.5, md: 1 },
        '& .ShelfRow-title': { fontSize: { xs: 15, md: 'inherit' } },
        '& .ShelfRow-title button': {
          display: { xs: '-webkit-box', md: 'block' },
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          // MUI makes a button link relative, which would trap the
          // row-wide ::after below inside the title.
          position: 'static',
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: { xs: 'normal', md: 'nowrap' }
        },
        '& .ShelfRow-title button::after': {
          content: '""',
          position: 'absolute',
          inset: 0
        },
        '& .ShelfRow-title button:focus-visible': { outline: 'none' }
      }}
    >
      {select}
      <Box
        sx={{
          display: { xs: 'flex', md: 'contents' },
          gridColumn: { xs: '1 / -1', md: 'auto' },
          alignItems: 'baseline',
          gap: 1,
          minWidth: 0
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
        <Box className="ShelfRow-title" sx={{ minWidth: 0 }}>
          {title}
        </Box>
      </Box>
      <Box
        sx={{
          display: { xs: 'flex', md: 'contents' },
          gridColumn: { xs: '1 / -1', md: 'auto' },
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
          '& > *': { minWidth: 0 },
          '&:not(:has(> :not(:empty)))': {
            display: { xs: 'none', md: 'contents' }
          }
        }}
      >
        <Cell>{people}</Cell>
        <Cell>{priority}</Cell>
        <Cell wrap>{labels}</Cell>
      </Box>
      <PhoneLine />
      <Cell>{when}</Cell>
      <RowAction>{action}</RowAction>
    </Box>
  )
}

/** A board of a shelf: its icon, name and project, then its facts. */
export function ShelfBoardRow({
  label,
  select,
  selected = false,
  icon,
  title,
  subtitle,
  when,
  action
}: {
  label: string
  select?: ReactNode
  selected?: boolean
  icon: ReactNode
  title: ReactNode
  subtitle?: string | undefined
  when: ReactNode
  action?: ReactNode
}): ReactElement {
  return (
    <Box
      component="li"
      aria-label={label}
      sx={{
        ...rowLook(selected),
        display: 'grid',
        alignItems: 'center',
        columnGap: { xs: 1.5, md: 2 },
        rowGap: { xs: 1.5, md: 1 },
        gridTemplateColumns: {
          xs: 'auto minmax(0, 1fr) auto',
          md: `${select === undefined ? '' : `${SELECT} `}auto minmax(0, 1fr) ${action === undefined ? '11rem' : WHEN_AND_ACTION}`
        },
        minHeight: 56,
        px: { xs: '14px', md: 1.5 },
        py: { xs: '14px', md: 0.75 },
        '& .ShelfRow-title a::after': {
          content: '""',
          position: 'absolute',
          inset: 0
        }
      }}
    >
      {select}
      {icon}
      <Box
        className="ShelfRow-title"
        sx={{ minWidth: 0, gridColumn: { xs: 'span 2', md: 'auto' } }}
      >
        <Typography
          variant="body2"
          noWrap
          sx={{ fontSize: { xs: 15, md: 14 } }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="caption"
            component="p"
            color="textSecondary"
            noWrap
          >
            {subtitle}
          </Typography>
        )}
      </Box>
      {action !== undefined && <PhoneLine />}
      <Box sx={{ gridColumn: { xs: 'span 2', md: 'auto' }, minWidth: 0 }}>
        {when}
      </Box>
      {action !== undefined && <RowAction>{action}</RowAction>}
    </Box>
  )
}

export function ShelfWhen({
  date,
  ago,
  note,
  tone = 'textSecondary'
}: {
  date: string
  ago: string
  note?: string | undefined
  tone?: 'textSecondary' | 'warning' | 'error'
}): ReactElement {
  return (
    <Tooltip title={date}>
      <Box className="ShelfRow-above" sx={{ minWidth: 0 }}>
        <Typography
          variant="body2"
          noWrap
          sx={{ fontSize: { xs: 13, md: 14 } }}
        >
          {ago}
        </Typography>
        {note && (
          <Typography
            variant="caption"
            component="p"
            color={tone}
            noWrap
            sx={{ fontWeight: tone === 'textSecondary' ? 400 : 500 }}
          >
            {note}
          </Typography>
        )}
      </Box>
    </Tooltip>
  )
}

// On a phone, the line of the card above when and the action.
function PhoneLine(): ReactElement {
  return (
    <Box
      aria-hidden
      sx={{
        display: { xs: 'block', md: 'none' },
        gridColumn: '1 / -1',
        borderTop: 1,
        borderColor: 'divider'
      }}
    />
  )
}

function RowAction({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      className="ShelfRow-above"
      sx={theme => ({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 0.5,
        [theme.breakpoints.down('md')]: {
          '&& .MuiButton-root': {
            ...tonal(theme),
            height: 32,
            px: 1.5,
            borderRadius: '100px',
            fontSize: 13,
            fontWeight: 500
          },
          '& .MuiIconButton-root': { width: 44, height: 44 }
        }
      })}
    >
      {children}
    </Box>
  )
}

function Cell({
  wrap = false,
  children
}: {
  wrap?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        minWidth: 0,
        flexWrap: wrap ? 'wrap' : 'nowrap',
        '&:empty': { display: { xs: 'none', md: 'flex' } }
      }}
    >
      {children}
    </Box>
  )
}
