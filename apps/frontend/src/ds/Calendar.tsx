import { Bottom, Check, Left, Plus, Right } from '@linagora/twake-icons'
import {
  Box,
  Button,
  ButtonBase,
  ButtonGroup,
  IconButton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
  type Theme
} from '@linagora/twake-mui'
import type { HTMLAttributes, ReactElement, ReactNode, Ref } from 'react'

import { toned, type Tone } from '@/ds/Columns'
import { useContrast } from '@/ds/contrast'
import { Icon } from '@/ds/Icon'
import { ListView } from '@/ds/ListView'

/** Creating an item in a day or a tray: what its button says, and does */
export interface CalendarAdd {
  label: string
  onAdd: () => void
}

function AddButton({
  add,
  className
}: {
  add: CalendarAdd
  className?: string
}): ReactElement {
  return (
    <Tooltip disableInteractive title={add.label}>
      <IconButton
        size="xsmall"
        className={className}
        aria-label={add.label}
        onClick={add.onAdd}
      >
        <Icon icon={Plus} size={12} />
      </IconButton>
    </Tooltip>
  )
}

// As in Twake Calendar: the step buttons around Today, then the period.
// `centred` centres the period between the buttons and the actions. Could go
// upstream to twake-ui with Calendar's.
export function CalendarToolbar({
  title,
  previousLabel,
  nextLabel,
  todayLabel,
  onPrevious,
  onNext,
  onToday,
  actions,
  centred = false
}: {
  title: string
  previousLabel: string
  nextLabel: string
  todayLabel: string
  onPrevious: () => void
  onNext: () => void
  onToday: () => void
  actions?: ReactNode
  centred?: boolean
}): ReactElement {
  const theme = useTheme()
  const compact = useMediaQuery(theme.breakpoints.down('md'))
  const { high } = useContrast()

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: compact ? 1 : 2,
        rowGap: 1,
        mb: 2,
        // A phone keeps its toolbar on one row, as its design.
        ...(compact &&
          centred && {
            display: 'grid',
            gridTemplateColumns: 'auto minmax(0, 1fr) auto',
            mb: 1
          })
      }}
    >
      <ButtonGroup
        variant="outlined"
        sx={theme => ({
          // Twake Calendar's outlined buttons: grey until hovered
          // Doubled: ButtonGroup's own border colours are more specific
          '&& .MuiButtonGroup-grouped': {
            bgcolor: 'background.paper',
            // Calendar's grey 900 at 28 %: Twake's theme has no greys
            borderColor: theme.alpha(theme.vars.palette.text.primary, 0.28),
            color: theme.alpha(theme.vars.palette.text.primary, 0.9),
            '&:hover': {
              bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.04),
              borderColor: theme.alpha(theme.vars.palette.primary.main, 0.32),
              color: 'primary.main'
            },
            ...(compact && {
              height: 36,
              minHeight: 36,
              minWidth: 34,
              px: 0,
              fontSize: 13
            })
          },
          ...(compact && { '&& .MuiButtonGroup-middleButton': { px: 1.5 } }),
          '& button:first-of-type': { borderRadius: '8px 0 0 8px' },
          '& button:last-of-type': { borderRadius: '0 8px 8px 0' }
        })}
      >
        <Tooltip disableInteractive title={previousLabel}>
          <Button aria-label={previousLabel} onClick={onPrevious}>
            <Icon icon={Left} size={compact ? 12 : 14} />
          </Button>
        </Tooltip>
        <Button onClick={onToday}>{todayLabel}</Button>
        <Tooltip disableInteractive title={nextLabel}>
          <Button aria-label={nextLabel} onClick={onNext}>
            <Icon icon={Right} size={compact ? 12 : 14} />
          </Button>
        </Tooltip>
      </ButtonGroup>
      <Typography
        variant="h5"
        component="h2"
        sx={{
          flex: 1,
          minWidth: 0,
          textTransform: 'capitalize',
          ...(centred
            ? {
                textAlign: 'center',
                // Rather than cut, the period sends the actions to the next
                // line; on a phone's one row it wraps on itself.
                ...(!high && !compact && { minWidth: 'max-content' }),
                ...(compact && { lineHeight: 1.25, overflowWrap: 'anywhere' }),
                fontSize: compact ? 14 : 20,
                fontWeight: 500
              }
            : {
                // A phone gives the title a line of its own, under the buttons
                ...(compact && { order: 1, flexBasis: '100%' }),
                fontSize: compact ? 16 : 22,
                fontWeight: compact ? 500 : 400
              })
        }}
        // High contrast wraps the month rather than cutting it
        noWrap={!high && !(compact && centred)}
      >
        {title}
      </Typography>
      {actions && (
        <Box
          sx={{
            ml: 'auto',
            // Bare toggles, the one shown greyed, keep a phone's toolbar on
            // one line, as its design.
            ...(compact && {
              '& .MuiToggleButtonGroup-root': {
                gap: 0.25,
                p: 0,
                bgcolor: 'transparent'
              },
              '&&& .MuiToggleButton-root': { px: 1.5, borderRadius: '8px' },
              '&&& .MuiToggleButton-root.Mui-selected': {
                color: 'text.primary',
                bgcolor: 'action.selected',
                boxShadow: 'none'
              }
            })
          }}
        >
          {actions}
        </Box>
      )}
    </Box>
  )
}

export function CalendarBody({
  aside,
  children
}: {
  aside: ReactNode
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          lg: 'minmax(0, 1fr) 280px'
        },
        alignItems: 'start',
        gap: { xs: 0, sm: 2 }
      }}
    >
      <div>{children}</div>
      {aside}
    </Box>
  )
}

const gridLines = {
  display: 'grid',
  gap: '1px',
  bgcolor: 'divider',
  border: 1,
  borderColor: 'divider',
  borderRadius: 2,
  overflow: 'hidden'
} as const

// The weekday names repeat what each day's label already says.
export function MonthGrid({
  weekdays,
  bare = false,
  children
}: {
  weekdays: string[]
  /** A phone's month: days without lines, as its design. */
  bare?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        ...(bare ? { display: 'grid' } : gridLines),
        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))'
      }}
    >
      {weekdays.map(weekday => (
        <Typography
          key={weekday}
          aria-hidden
          variant="caption"
          color="textSecondary"
          sx={{
            bgcolor: 'background.paper',
            textAlign: 'center',
            py: bare ? 0.5 : 1,
            fontSize: 12
          }}
        >
          {weekday}
        </Typography>
      ))}
      {children}
    </Box>
  )
}

// Seven columns, or on a phone one day under another, where titles wrap
// rather than being cut.
export function WeekGrid({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      sx={{
        ...gridLines,
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          md: 'repeat(7, minmax(0, 1fr))'
        },
        '& .CalendarChip': { alignItems: 'flex-start', py: 0.5 },
        '& .CalendarChip-mark': { mt: '0.125rem' },
        '& .CalendarChip-title': { whiteSpace: 'normal' },
        '& .CalendarChip-time': { display: 'block' }
      }}
    >
      {children}
    </Box>
  )
}

function DayNumber({
  number,
  today,
  selected = false
}: {
  number: number
  today: boolean
  selected?: boolean
}): ReactElement {
  return (
    <Typography
      variant="caption"
      sx={{
        width: '1.75rem',
        height: '1.75rem',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        fontWeight: today || selected ? 600 : 400,
        color: today ? 'primary.contrastText' : 'inherit',
        bgcolor: today ? 'primary.main' : 'transparent',
        boxShadow: selected && !today ? 'inset 0 0 0 1.5px' : 'none'
      }}
    >
      {number}
    </Typography>
  )
}

// Dark, a day outside the month is lighter than the others, as its design.
// Not under a drag, whose tint its dark rule would outweigh.
const dayTone = (theme: Theme, outside: boolean, highlighted: boolean) => ({
  bgcolor: outside ? 'background.default' : 'background.paper',
  color: outside ? 'text.disabled' : 'text.secondary',
  ...(outside &&
    !highlighted &&
    theme.applyStyles('dark', {
      bgcolor: 'background.paper',
      backgroundImage:
        'linear-gradient(rgba(255,255,255,.072), rgba(255,255,255,.072))'
    }))
})

// Laid over the day's own background: the grid's lines show through a
// see-through one. An outline leaves the layout as it is.
const dropTarget = (theme: Theme) => ({
  backgroundImage: `linear-gradient(${theme.vars.palette.action.hover}, ${theme.vars.palette.action.hover})`,
  outline: `2px dashed ${theme.vars.palette.primary.main}`,
  outlineOffset: -2
})

/**
 * With `add`, a + shows on hover or focus, and a click on the empty part of
 * the day does the same: the + is what a keyboard reaches.
 */
export function DayCell({
  label,
  number,
  outside,
  today,
  add,
  weekday,
  ref,
  highlighted = false,
  children
}: {
  label: string
  number: number
  outside: boolean
  today: boolean
  add?: CalendarAdd | undefined
  /** Named beside the number in a week, which has no row of weekdays. */
  weekday?: string
  ref?: Ref<HTMLElement>
  /** A task is being dragged over it. */
  highlighted?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      ref={ref}
      role="group"
      aria-label={label}
      aria-current={today ? 'date' : undefined}
      onClick={
        add &&
        ((event: { target: EventTarget; currentTarget: EventTarget }) => {
          if (event.target === event.currentTarget) add.onAdd()
        })
      }
      sx={theme => ({
        ...dayTone(theme, outside, highlighted),
        minHeight: weekday ? { xs: '3.5rem', md: '24rem' } : '7rem',
        minWidth: 0,
        p: weekday ? 1 : 0.5,
        display: 'grid',
        gridAutoRows: 'min-content',
        alignContent: 'start',
        gap: 0.5,
        ...(add && {
          cursor: 'pointer',
          '@media (hover: hover)': { '& .DayCell-add': { opacity: 0 } },
          '&:hover .DayCell-add, & .DayCell-add:focus-visible': { opacity: 1 }
        }),
        ...(highlighted && dropTarget(theme))
      })}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          '& button': { pointerEvents: 'auto' }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          {weekday && (
            <Typography
              aria-hidden
              variant="caption"
              sx={{ fontWeight: 600, textTransform: 'capitalize' }}
            >
              {weekday}
            </Typography>
          )}
          <DayNumber number={number} today={today} />
        </Box>
        {add && <AddButton add={add} className="DayCell-add" />}
      </Box>
      {children}
    </Box>
  )
}

export function DayButton({
  label,
  number,
  outside,
  today,
  selected,
  marks,
  onSelect,
  ref,
  highlighted = false
}: {
  label: string
  number: number
  outside: boolean
  today: boolean
  selected: boolean
  /** A dot a task, up to three, in the tone of its due state. */
  marks: DayMark[]
  onSelect: () => void
  ref?: Ref<HTMLButtonElement>
  /** A task is being dragged over it. */
  highlighted?: boolean
}): ReactElement {
  const { high } = useContrast()
  return (
    <ButtonBase
      ref={ref}
      aria-label={label}
      aria-current={today ? 'date' : undefined}
      aria-pressed={selected}
      onClick={onSelect}
      sx={theme => ({
        color: outside ? 'text.disabled' : 'text.primary',
        minHeight: 48,
        flexDirection: 'column',
        justifyContent: 'flex-start',
        gap: '2px',
        fontSize: 14,
        ...(highlighted && dropTarget(theme))
      })}
    >
      <Box
        component="span"
        sx={{
          width: 32,
          height: 32,
          display: 'grid',
          placeItems: 'center',
          borderRadius: '50%',
          ...(today && {
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            fontWeight: 500
          }),
          ...(selected && !today && { boxShadow: 'inset 0 0 0 1.5px' })
        }}
      >
        {number}
      </Box>
      <Box sx={{ display: 'flex', gap: '3px', height: 6 }}>
        {marks.slice(0, 3).map((mark, index) => (
          <Box
            key={index}
            sx={theme => ({
              width: 6,
              height: 6,
              borderRadius: '50%',
              bgcolor:
                mark === 'done'
                  ? 'text.disabled'
                  : toned(theme, MARK_TONES[mark], high).color
            })}
          />
        ))}
      </Box>
    </ButtonBase>
  )
}

/** A task's due state, as a day's dot shows it. */
export type DayMark = 'done' | 'late' | 'today' | 'open'
const MARK_TONES = {
  late: 'error',
  today: 'warning',
  open: 'info'
} as const satisfies Record<Exclude<DayMark, 'done'>, Tone>

/** What makes a chip draggable, spread on it. */
export type ChipDrag = HTMLAttributes<HTMLElement> & {
  ref: (node: HTMLElement | null) => void
  /** It stays in place, dimmed, while its preview is dragged. */
  dragging: boolean
}

export function CalendarChip({
  done,
  late = false,
  dueToday = false,
  time,
  highlighted = false,
  onClick,
  drag,
  children
}: {
  done: boolean
  /** Tinted red, as a late task across the designs. */
  late?: boolean
  /** Tinted amber, as a task due today. */
  dueToday?: boolean
  time?: string | null | undefined
  /** The task just created, standing out as a selected one. */
  highlighted?: boolean
  onClick: () => void
  drag?: ChipDrag | undefined
  children: ReactNode
}): ReactElement {
  const { dragging = false, ...draggable } = drag ?? {}
  const { high } = useContrast()
  const tone: Tone = done
    ? 'muted'
    : late
      ? 'error'
      : dueToday
        ? 'warning'
        : 'info'
  return (
    <ButtonBase
      className="CalendarChip"
      data-new-task={highlighted ? '' : undefined}
      onClick={onClick}
      {...draggable}
      // Space picks the chip up, so its release must not also open it, as a
      // button does. Enter still opens it.
      onKeyUp={
        drag &&
        ((event: { key: string; preventDefault: () => void }) => {
          if (event.key === ' ') event.preventDefault()
        })
      }
      sx={theme => ({
        opacity: dragging ? 0.4 : 1,
        justifyContent: 'flex-start',
        gap: 0.75,
        minWidth: 0,
        minHeight: 24,
        px: 0.75,
        borderRadius: '4px',
        ...toned(theme, tone, high),
        // An open task reads in the text colour, its box alone in the tone.
        ...(tone === 'info' &&
          !high && { '& .CalendarChip-title': { color: 'text.primary' } }),
        textDecoration: done ? 'line-through' : 'none',
        typography: 'caption',
        fontSize: 12,
        '&:hover': { filter: 'brightness(0.97)' },
        '&:focus-visible': {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: -2
        },
        ...(highlighted && {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: -2
        })
      })}
    >
      <Box
        component="span"
        aria-hidden
        className="CalendarChip-mark"
        sx={{
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          width: 12,
          height: 12,
          boxSizing: 'border-box',
          borderRadius: '3px',
          ...(done
            ? { bgcolor: 'text.disabled', color: 'background.paper' }
            : {
                border: '1.5px solid currentColor',
                bgcolor: 'background.paper'
              })
        }}
      >
        {done && <Icon icon={Check} size={10} />}
      </Box>
      <Box
        component="span"
        className="CalendarChip-title"
        sx={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          textAlign: 'start'
        }}
      >
        {time && (
          <>
            <Box
              component="span"
              className="CalendarChip-time"
              sx={{
                color: 'text.secondary',
                fontVariantNumeric: 'tabular-nums'
              }}
            >
              {time}
            </Box>{' '}
          </>
        )}
        {children}
      </Box>
    </ButtonBase>
  )
}

export function CalendarTray({
  label,
  count,
  empty,
  expanded,
  onToggle,
  add,
  ref,
  highlighted = false,
  children
}: {
  label: string
  count: number
  /** Said in place of the list when the tray holds nothing. */
  empty?: string | undefined
  expanded: boolean
  onToggle: () => void
  add?: CalendarAdd | undefined
  ref?: Ref<HTMLElement>
  /** A task is being dragged over it. */
  highlighted?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      ref={ref}
      component="section"
      sx={theme => ({
        p: '8px 8px 16px 12px',
        border: 1,
        borderColor: 'divider',
        borderRadius: '12px',
        // A phone lists it as a row under the day, from edge to edge, as its
        // design.
        [theme.breakpoints.down('sm')]: {
          mx: -2,
          p: '0 16px',
          border: 0,
          borderTop: 1,
          borderColor: 'divider',
          borderRadius: 0
        },
        ...(highlighted && dropTarget(theme))
      })}
    >
      <Typography
        component="h2"
        sx={{
          minHeight: { xs: 44, sm: 40 },
          display: 'flex',
          alignItems: 'center',
          gap: 0.5
        }}
      >
        <ButtonBase
          aria-expanded={expanded}
          onClick={onToggle}
          sx={{
            gap: 1,
            px: 0.5,
            py: 0.5,
            ml: -0.5,
            mr: 'auto',
            borderRadius: 1,
            font: 'inherit',
            fontSize: { xs: 15, sm: 14 },
            fontWeight: 500,
            '&:hover': { bgcolor: 'action.hover' },
            '& > svg': { color: 'text.secondary' }
          }}
        >
          <Icon icon={expanded ? Bottom : Right} size={12} />
          {label}{' '}
          <Box
            component="span"
            sx={theme => ({
              display: 'grid',
              placeItems: 'center',
              minWidth: 18,
              height: 18,
              px: '5px',
              boxSizing: 'border-box',
              borderRadius: 999,
              bgcolor: 'action.selected',
              fontSize: 11,
              fontWeight: 400,
              // A phone writes the count bare, in grey.
              [theme.breakpoints.down('sm')]: {
                minWidth: 0,
                px: 0,
                bgcolor: 'transparent',
                color: 'text.secondary',
                fontSize: 13
              }
            })}
          >
            {count}
          </Box>
        </ButtonBase>
        {add && <AddButton add={add} />}
      </Typography>
      {expanded &&
        (count === 0 && empty ? (
          <Typography
            sx={{
              m: '8px 4px 0',
              fontSize: 13,
              lineHeight: '19px',
              color: 'text.secondary'
            }}
          >
            {empty}
          </Typography>
        ) : (
          <ChipList label={label} roomy>
            {children}
          </ChipList>
        ))}
    </Box>
  )
}

export function DayAgenda({
  label,
  note,
  empty,
  add,
  rows = false,
  children
}: {
  label: string
  /** Beside the day, as "Today · 1 task". */
  note: string
  empty: string
  add?: CalendarAdd | undefined
  /** The day's tasks as list rows, its children each one, not chips. */
  rows?: boolean
  children: ReactNode[]
}): ReactElement {
  return (
    <Box
      component="section"
      aria-label={label}
      sx={{
        mt: 1,
        pt: { xs: 1.75, sm: 1 },
        // A phone's day runs from edge to edge, as its design.
        mx: { xs: -2, sm: 0 },
        px: { xs: 2, sm: 0 },
        borderTop: 1,
        borderColor: 'divider'
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: { xs: 0.75, sm: 0.5 }
        }}
      >
        <Typography component="h3" sx={{ fontSize: 15, fontWeight: 500 }}>
          {label}
        </Typography>
        <Typography color="textSecondary" sx={{ fontSize: 13, flex: 1 }}>
          {note}
        </Typography>
        {add && <AddButton add={add} />}
      </Box>
      {children.length > 0 && rows ? (
        <ListView>
          <Box
            component="ul"
            aria-label={label}
            sx={theme => ({
              m: 0,
              p: 0,
              // A phone's day draws a line over its first task; the tray
              // under it draws the one under its last.
              [theme.breakpoints.down('sm')]: {
                '& > li:first-of-type': {
                  borderTop: 1,
                  borderColor: 'divider'
                },
                '& > li:last-of-type': { borderBottom: 0 }
              }
            })}
          >
            {children}
          </Box>
        </ListView>
      ) : children.length > 0 ? (
        <ChipList roomy>{children}</ChipList>
      ) : (
        <Typography variant="body2" color="textSecondary">
          {empty}
        </Typography>
      )}
    </Box>
  )
}

export function ChipList({
  label,
  roomy = false,
  children
}: {
  label?: string
  roomy?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        listStyle: 'none',
        p: 0,
        m: 0,
        display: 'grid',
        gap: roomy ? 0.75 : 0.5,
        '& > li': { display: 'grid', minWidth: 0 },
        ...(roomy && {
          '& .CalendarChip': { px: 1.25, py: 0.75, typography: 'body2' }
        })
      }}
    >
      {children}
    </Box>
  )
}
