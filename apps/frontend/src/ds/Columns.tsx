import { Cross, Plus } from '@linagora/twake-icons'
import {
  Box,
  Button,
  ButtonBase,
  Checkbox,
  Skeleton,
  styled,
  Tooltip,
  Typography,
  type Theme
} from '@linagora/twake-mui'
import {
  useId,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref
} from 'react'

import { useContrast } from '@/ds/contrast'
import { Highlight } from '@/ds/Highlight'
import { Icon } from '@/ds/Icon'

export function Columns({
  ref,
  height,
  children
}: {
  ref?: Ref<HTMLDivElement>
  /** Longer columns scroll within it: see FillingColumns. */
  height?: string | undefined
  children: ReactNode
}): ReactElement {
  const { high } = useContrast()
  return (
    <Box
      ref={ref}
      sx={{
        // Under 320px of room, the page scrolls too, as for the Gantt.
        ...(height && { height, minHeight: 320 }),
        display: 'flex',
        alignItems: 'flex-start',
        gap: 2,
        overflowX: 'auto',
        // Room for a focus ring at either end, which the scroll would cut.
        px: high ? 1 : 0.5,
        mx: high ? -1 : -0.5,
        pb: 2
      }}
    >
      {children}
    </Box>
  )
}

const COLUMN_RADIUS = '12px'

export function EmptyColumn({ label }: { label: string }): ReactElement {
  return (
    <Typography
      role="status"
      variant="body2"
      color="textSecondary"
      sx={{ py: 3, textAlign: 'center' }}
    >
      {label}
    </Typography>
  )
}

export function ColumnsSkeleton({ label }: { label: string }): ReactElement {
  return (
    <Box role="progressbar" aria-label={label}>
      <Columns>
        {[3, 2, 1].map(cards => (
          <Box
            key={cards}
            sx={{
              flex: '0 0 18rem',
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              p: 1.5,
              borderRadius: COLUMN_RADIUS,
              bgcolor: 'background.default'
            }}
          >
            <Skeleton variant="text" width="40%" />
            {Array.from({ length: cards }, (_, index) => (
              <Skeleton
                key={index}
                variant="rounded"
                height={88}
                sx={{ bgcolor: 'background.paper' }}
              />
            ))}
          </Box>
        ))}
      </Columns>
    </Box>
  )
}

/** A column's status: its tint, and its label's dot. */
export type ColumnTone = 'neutral' | 'progress' | 'done'

const toneColor = (theme: Theme, tone: ColumnTone): string =>
  ({
    neutral: theme.vars.palette.text.secondary,
    progress: theme.vars.palette.primary.main,
    done: theme.vars.palette.success.main
  })[tone]

// Darker on light grounds, so the column's text in it reads.
const toneText = (theme: Theme, tone: ColumnTone): string =>
  ({
    neutral: theme.vars.palette.text.secondary,
    progress: theme.vars.palette.primary.dark,
    done: theme.vars.palette.success.dark
  })[tone]

const tint = (theme: Theme, tone: ColumnTone, alpha: number): string => {
  const color = theme.alpha(toneColor(theme, tone), alpha)
  return `linear-gradient(${color}, ${color})`
}

/** A status's name in a pill of its tone, after a dot of it. */
const statusPillSx = (theme: Theme, tone: ColumnTone) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.75,
  minWidth: 0,
  px: 1,
  py: 0.25,
  borderRadius: 3,
  overflowWrap: 'anywhere' as const,
  fontSize: 13,
  fontWeight: 500,
  bgcolor: theme.alpha(toneColor(theme, tone), 0.12),
  '&::before': {
    content: '""',
    flexShrink: 0,
    width: 8,
    height: 8,
    borderRadius: '50%',
    bgcolor: toneColor(theme, tone)
  }
})

export function StatusPill({
  tone,
  children
}: {
  tone: ColumnTone
  children: ReactNode
}): ReactElement {
  return (
    <Box component="span" sx={theme => statusPillSx(theme, tone)}>
      {children}
    </Box>
  )
}

export interface ColumnProps {
  title: string
  tone?: ColumnTone
  /** What the header counts or sums; nothing shows for null. */
  count: ReactNode
  actions?: ReactNode
  /** Stays under the cards while they scroll. */
  footer?: ReactNode
  children: ReactNode
}

export function Column({
  title,
  tone = 'neutral',
  count,
  actions,
  footer,
  children,
  ref,
  highlighted = false,
  handle,
  grab,
  drag = 'none',
  style
}: ColumnProps & {
  ref?: Ref<HTMLElement>
  highlighted?: boolean
  /** Spread on the title, the keyboard's way to pick the column up to reorder it. */
  handle?: HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> }
  /** Spread on the header, the pointer's way to pick the column up. */
  grab?: HTMLAttributes<HTMLElement>
  /** `placeholder` is the slot a dragged column leaves, `lifted` the column under the pointer. */
  drag?: 'none' | 'placeholder' | 'lifted'
  style?: CSSProperties
}): ReactElement {
  const titleId = useId()
  return (
    <Box
      ref={ref}
      component="section"
      data-column=""
      aria-labelledby={titleId}
      // eslint-disable-next-line no-restricted-syntax -- a drag's transform, every frame
      style={style}
      sx={theme => ({
        flex: { xs: '0 0 320px', sm: '0 0 290px' },
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        // As tall as its cards, up to the height its row may set.
        maxHeight: '100%',
        p: { xs: '8px 12px 12px', sm: 1 },
        borderRadius: COLUMN_RADIUS,
        '--column-tone': toneText(theme, tone),
        bgcolor: highlighted
          ? theme.alpha(theme.vars.palette.primary.main, 0.08)
          : 'background.default',
        // A status column is a faint tint over white, the others stay grey.
        // Opaque, so a lifted column hides the columns it passes over.
        ...(!highlighted &&
          tone !== 'neutral' && {
            bgcolor: 'background.paper',
            backgroundImage: tint(theme, tone, 0.05)
          }),
        // Dark, a column is lighter than the board under it, as its design.
        ...(!highlighted &&
          theme.applyStyles('dark', {
            '--column-tone': toneColor(theme, tone),
            bgcolor: 'background.paper',
            backgroundImage:
              tone === 'neutral'
                ? 'linear-gradient(rgba(255,255,255,.072), rgba(255,255,255,.072))'
                : tint(theme, tone, 0.1)
          })),
        transition: 'background-color 120ms',
        ...(drag === 'placeholder' && { opacity: 0.4 }),
        ...(drag === 'lifted' && { boxShadow: theme.vars.shadows[8] })
      })}
    >
      <Box
        {...grab}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexShrink: 0,
          minHeight: 36,
          pl: 1,
          pr: 0.5,
          ...(handle && { cursor: 'grab' })
        }}
      >
        <Typography
          id={titleId}
          variant="subtitle1"
          component="h2"
          // Otherwise the heading takes the handle's name, count included.
          aria-label={handle ? title : undefined}
          sx={theme => statusPillSx(theme, tone)}
        >
          {handle ? (
            <Box
              component="span"
              {...handle}
              sx={theme => ({
                borderRadius: 1,
                '&:focus-visible': {
                  outline: `2px solid ${theme.vars.palette.primary.main}`,
                  outlineOffset: '4px'
                }
              })}
            >
              {title}
            </Box>
          ) : (
            title
          )}
        </Typography>
        {count !== null && (
          <Typography
            variant="caption"
            color="textSecondary"
            aria-hidden={handle ? true : undefined}
            // A total keeps its amount and unit together beside a long name.
            sx={{ whiteSpace: 'nowrap', flexShrink: 0, fontSize: 13 }}
          >
            {count}
          </Typography>
        )}
        {actions}
      </Box>
      <Box
        data-column-cards=""
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          flex: '0 1 auto',
          minHeight: 0,
          overflowX: 'hidden',
          overflowY: drag === 'lifted' ? 'hidden' : 'auto',
          scrollbarWidth: 'thin',
          // Room for the cards' shadow and focus ring, which the scroll would cut.
          mx: -1,
          px: 1,
          my: -0.5,
          py: 0.5,
          // Squeezed, the cards would shrink rather than scroll.
          '& > *': { flexShrink: 0 }
        }}
      >
        {children}
      </Box>
      {footer && <Box sx={{ flexShrink: 0 }}>{footer}</Box>}
    </Box>
  )
}

export const ColumnAddButton = styled(Button)(({ theme }) => ({
  justifyContent: 'flex-start',
  fontSize: theme.typography.body2.fontSize,
  color: theme.vars.palette.text.secondary,
  '&:hover': { color: theme.vars.palette.text.primary },
  // Only a board's column takes its status colour; a list's section keeps the
  // plain button.
  '[data-column] &': {
    height: 40,
    color: 'var(--column-tone)',
    backgroundColor: theme.alpha(theme.vars.palette.background.paper, 0.6),
    border: `1px solid ${theme.alpha(theme.vars.palette.text.primary, 0.08)}`,
    borderRadius: theme.spacing(1)
  },
  '[data-column] &:hover': {
    color: 'var(--column-tone)',
    backgroundColor: theme.vars.palette.background.paper
  }
}))

export const NewColumnButton = styled(ColumnAddButton)(({ theme }) => ({
  flex: '0 0 12rem',
  height: 48,
  border: `1px dashed ${theme.vars.palette.divider}`,
  borderRadius: theme.spacing(1)
}))

export interface CardProps {
  label: string
  menu?: ReactNode
  children: ReactNode
  /** The task just created, standing out as a selected one. */
  highlighted?: boolean
  /** Picked to change along with other tasks. */
  selected?: boolean
  // Capture phase: the drag sensor owns the card's own onKeyDown.
  onKeyDownCapture?: KeyboardEventHandler<HTMLElement>
}

// The menu shows on hover or focus; touch screens always show it.
export function Card({
  label,
  menu,
  children,
  ref,
  drag = 'none',
  highlighted = false,
  selected = false,
  ...rest
}: CardProps &
  HTMLAttributes<HTMLElement> & {
    ref?: Ref<HTMLElement>
    /** `placeholder` is the slot a dragged card leaves, `lifted` the card under the pointer. */
    drag?: 'none' | 'placeholder' | 'lifted'
  }): ReactElement {
  return (
    <Box
      {...rest}
      ref={ref}
      component="article"
      aria-label={label}
      data-new-task={highlighted ? '' : undefined}
      sx={theme => ({
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        p: 1.5,
        overflowWrap: 'anywhere',
        borderRadius: 2,
        bgcolor: 'background.paper',
        border: 1,
        borderColor: 'divider',
        boxShadow: '0 1px 2px rgba(28,27,31,.04)',
        // A board can hold hundreds of cards: the ones off screen are not painted on every scroll or hover frame.
        contentVisibility: 'auto',
        containIntrinsicSize: 'auto 96px',
        transition: 'box-shadow 120ms, border-color 120ms',
        '&:hover': { boxShadow: 2, borderColor: 'transparent' },
        '&:focus-visible': {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: 2
        },
        ...(selected && {
          backgroundImage: `linear-gradient(${theme.vars.palette.action.selected}, ${theme.vars.palette.action.selected})`
        }),
        ...(highlighted && {
          bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.08),
          borderColor: 'primary.main',
          '&:hover': { boxShadow: 2 }
        }),
        ...(drag === 'placeholder' && {
          opacity: 0.4,
          '&:hover': {}
        }),
        ...(drag === 'lifted' && {
          cursor: 'grabbing',
          boxShadow: 8,
          borderColor: 'transparent',
          rotate: '2deg'
        }),
        '& > [data-card-menu]': {
          opacity: 0,
          transition: 'opacity 120ms',
          zIndex: 1
        },
        '&:hover > [data-card-menu], &:focus-within > [data-card-menu], & > [data-card-menu]:has([aria-expanded="true"])':
          { opacity: 1 },
        '@media (hover: none)': { '& > [data-card-menu]': { opacity: 1 } }
      })}
    >
      {menu && (
        <Box
          data-card-menu=""
          sx={{
            position: 'absolute',
            top: 4,
            right: 4,
            bgcolor: 'background.paper',
            borderRadius: '50%'
          }}
        >
          {menu}
        </Box>
      )}
      {children}
    </Box>
  )
}

export interface KeySelect {
  label: string
  checked: boolean
  /** `range` when Shift was held. */
  onToggle: (range: boolean) => void
  /** Shows the box on every task, not only the hovered one. */
  selecting: boolean
}

/**
 * The task's key, which gives its place to a check box while the card or row
 * is hovered or focused, or while `selecting`. The box sits above the title's
 * link, which covers the card.
 */
export function SelectableKey({
  taskKey,
  select
}: {
  taskKey: string
  select?: KeySelect | undefined
}): ReactElement {
  const key = (
    <Typography
      variant="caption"
      color="textSecondary"
      noWrap
      sx={{ fontSize: { xs: 13, sm: 12 } }}
    >
      {taskKey}
    </Typography>
  )
  if (!select) return key
  const shown = {
    '& > [data-select]': { opacity: 1 },
    '& > [data-key]': { opacity: 0 }
  }
  return (
    <Box
      sx={{
        display: 'inline-grid',
        alignItems: 'center',
        justifyItems: 'start',
        '& > *': { gridArea: '1 / 1', transition: 'opacity 120ms' },
        '& > [data-select]': { opacity: 0, position: 'relative', zIndex: 1 },
        '@media (hover: hover)': {
          ':is(article, li):is(:hover, :focus-within) > * > &, :is(article, li):is(:hover, :focus-within) > &':
            shown
        },
        '&:focus-within': shown,
        ...(select.selecting && shown),
        // While selecting on a phone, the check box comes before the key.
        ...(select.selecting && {
          '@media (max-width: 543.95px)': {
            display: 'inline-flex',
            gap: 1.5,
            '&&& > [data-key]': { opacity: 1, minWidth: '3.75em' },
            '& > [data-select]': { order: -1 }
          }
        })
      }}
    >
      <Box component="span" data-key="" sx={{ display: 'flex' }}>
        {key}
      </Box>
      <Box component="span" data-select="" sx={{ display: 'flex' }}>
        <Checkbox
          size="small"
          checked={select.checked}
          onChange={event => {
            const click = event.nativeEvent
            select.onToggle('shiftKey' in click && click.shiftKey === true)
          }}
          slotProps={{ input: { 'aria-label': select.label } }}
          sx={{ p: 0 }}
        />
      </Box>
    </Box>
  )
}

export function CardTitle({
  done = false,
  children
}: {
  done?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        lineHeight: { xs: '21px', sm: '20px' },
        fontSize: { xs: 15, sm: 14 },
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        '& > *': {
          fontWeight: 'inherit',
          lineHeight: 'inherit',
          fontSize: 'inherit'
        },
        // Stretches the title button or link over the whole card, so a click anywhere on it opens the task.
        '& > :is(button, a)': {
          position: 'static',
          ...(done && { textDecoration: 'line-through' })
        },
        '& > :is(button, a)::after': {
          content: '""',
          position: 'absolute',
          inset: 0
        }
      }}
    >
      {children}
    </Box>
  )
}

/** A card being dragged, or carried along in a dragged column (`none`). */
export function CardDragPreview({
  taskKey,
  title,
  drag = 'lifted'
}: {
  taskKey: string
  title: string
  drag?: 'lifted' | 'none'
}): ReactElement {
  return (
    <Card label={`${taskKey} ${title}`} drag={drag}>
      <Typography variant="caption" color="textSecondary">
        {taskKey}
      </Typography>
      <CardTitle>{title}</CardTitle>
    </Card>
  )
}

export function Meta({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.75,
        // A count that toggles, as the sub-tasks', reads as the chips beside it.
        '& > .MuiButton-root': {
          minHeight: 24,
          height: 24,
          fontSize: 12,
          fontWeight: 400
        }
      }}
    >
      {children}
    </Box>
  )
}

// The chip colours of the approved designs, light then dark: `neutral` has no
// ground, `muted` and `plain` the grey one with a secondary or a primary text.
type Tint = readonly [ground: string, text: string]
const TINTS = {
  neutral: [
    ['transparent', 'rgba(66,66,68,.64)'],
    ['transparent', 'rgba(255,255,255,.64)']
  ],
  muted: [
    ['#F3F6F9', 'rgba(66,66,68,.64)'],
    ['rgba(255,255,255,.072)', 'rgba(255,255,255,.64)']
  ],
  plain: [
    ['#F3F6F9', '#424244'],
    ['rgba(255,255,255,.072)', '#FFFFFF']
  ],
  error: [
    ['#fceeee', '#ff3347'],
    ['rgba(255,122,135,.16)', '#ff7a87']
  ],
  warning: [
    ['#fff8e1', '#b5672c'],
    ['rgba(255,202,40,.16)', '#ffca28']
  ],
  success: [
    ['#e0f5f1', '#00796b'],
    ['rgba(80,225,197,.22)', '#91e7dd']
  ],
  info: [
    ['#e3f1ff', '#0a84ff'],
    ['rgba(123,189,255,.16)', '#7bbdff']
  ],
  pink: [
    ['#fce4ec', '#ad1457'],
    ['rgba(255,50,118,.22)', '#e791b7']
  ],
  violet: [
    ['#f1e8fd', '#7b3fe4'],
    ['rgba(138,50,255,.22)', '#b091e7']
  ]
} as const satisfies Record<string, readonly [Tint, Tint]>

export type Tone = keyof typeof TINTS

const tinted = (theme: Theme, tone: Tone) => {
  const [[ground, text], [darkGround, darkText]] = TINTS[tone]
  return {
    color: text,
    bgcolor: ground,
    ...theme.applyStyles('dark', { color: darkText, bgcolor: darkGround })
  }
}

// High contrast keeps the theme's own colours, which reach 4.5:1.
const PALETTE_TONES = ['error', 'warning', 'success', 'info'] as const
const contrasted = (theme: Theme, tone: Tone) => {
  const palette = PALETTE_TONES.find(each => each === tone)
  return palette
    ? {
        color: theme.vars.palette[palette].main,
        bgcolor: theme.alpha(theme.vars.palette[palette].main, 0.12)
      }
    : { color: theme.vars.palette.text.secondary, bgcolor: 'transparent' }
}

/** A chip's tint in its tone, or the theme's own colours under high contrast. */
export const toned = (theme: Theme, tone: Tone, high: boolean) =>
  high ? contrasted(theme, tone) : tinted(theme, tone)

// The label tones of the designs, which a label without a colour of its own
// takes by its name, keyed as twake-mui keys an avatar's colour.
const LABEL_TONES: readonly Tone[] = [
  'pink',
  'success',
  'violet',
  'pink',
  'info',
  'warning',
  'success',
  'info',
  'violet',
  'warning',
  'pink'
]

// A picked colour shows as the label tone nearest its hue; a grey one as
// grey.
export function labelTone(name: string, color: string | null): Tone {
  if (color === null) {
    const key = Array.from(name.toUpperCase()).reduce(
      (sum, letter) => sum + letter.charCodeAt(0),
      0
    )
    return LABEL_TONES[key % LABEL_TONES.length] ?? 'pink'
  }
  const [red, green, blue] = [1, 3, 5].map(at =>
    parseInt(color.slice(at, at + 2), 16)
  ) as [number, number, number]
  const high = Math.max(red, green, blue)
  const low = Math.min(red, green, blue)
  if (high - low < 40) return 'muted'
  const hue =
    high === red
      ? (60 * (green - blue)) / (high - low)
      : high === green
        ? 120 + (60 * (blue - red)) / (high - low)
        : 240 + (60 * (red - green)) / (high - low)
  const degrees = (hue + 360) % 360
  if (degrees < 15 || degrees >= 300) return 'pink'
  if (degrees < 65) return 'warning'
  if (degrees < 190) return 'success'
  if (degrees < 245) return 'info'
  return 'violet'
}

// A chip in a task's field row, as on the designs.
const FIELD_PILL = {
  height: 26,
  gap: '4px',
  borderRadius: '13px',
  fontSize: 13
} as const

/** A fact of a task's field row, such as one of its dates, in its tone. */
export function FieldChip({
  tone = 'plain',
  bare = false,
  children
}: {
  tone?: Tone
  /** Its text alone, in its tone, as a phone lists the dates. */
  bare?: boolean
  children: ReactNode
}): ReactElement {
  const { high } = useContrast()
  return (
    <Box
      component="span"
      sx={theme => {
        if (bare) {
          const [[, text], [, darkText]] = TINTS[tone]
          return {
            display: 'block',
            fontSize: 14,
            ...(high
              ? { color: contrasted(theme, tone).color }
              : {
                  color: text,
                  ...theme.applyStyles('dark', { color: darkText })
                })
          }
        }
        return {
          ...FIELD_PILL,
          display: 'inline-flex',
          alignItems: 'center',
          px: '10px',
          boxSizing: 'border-box',
          whiteSpace: 'nowrap',
          ...(high ? contrasted(theme, tone) : tinted(theme, tone))
        }
      }}
    >
      {children}
    </Box>
  )
}

// A compact icon and text pill for a card's facts (due date, counts). A
// `strong` one, the priority, is medium; a `date` is wider, as on the designs.
// A `field` one sits in a task's field row, a size up.
export function MetaChip({
  icon,
  tone = 'neutral',
  label,
  strong = false,
  date = false,
  field = false,
  children
}: {
  icon: ReactNode
  tone?: Tone
  label: string
  strong?: boolean
  date?: boolean
  field?: boolean
  children?: ReactNode
}): ReactElement {
  const { high } = useContrast()
  return (
    <Box
      component="span"
      aria-label={label}
      role="img"
      className={date && tone === 'plain' ? 'MetaChip-plainDate' : undefined}
      sx={theme => ({
        display: 'inline-flex',
        alignItems: 'center',
        gap: date ? '6px' : 0.5,
        height: 24,
        px: tone === 'neutral' ? 0 : date ? 1 : 0.75,
        ...(date && { minWidth: 80 }),
        boxSizing: 'border-box',
        borderRadius: 1,
        fontSize: 12,
        fontWeight: strong ? 500 : 400,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...(high ? contrasted(theme, tone) : tinted(theme, tone)),
        '& svg': {
          width: strong ? 12 : 14,
          height: strong ? 12 : 14,
          flexShrink: 0
        },
        // The phone designs write a size up, and an ordinary date bare.
        [theme.breakpoints.down('sm')]: {
          fontSize: 13,
          ...(date &&
            tone === 'plain' && {
              bgcolor: 'transparent',
              color: 'text.secondary'
            })
        },
        ...(field && { ...FIELD_PILL, px: 1, fontWeight: 400 })
      })}
    >
      {icon}
      {children && <span aria-hidden>{children}</span>}
    </Box>
  )
}

export function hueOf(name: string): number {
  let hash = 7
  for (let index = 0; index < name.length; index++) {
    hash = (hash * 31 + name.charCodeAt(index)) % 360
  }
  return hash
}

// A label without a picked colour gets a stable hue from its name.
export function LabelChip({
  name,
  color = null,
  highlight = '',
  remove
}: {
  name: string
  color?: string | null | undefined
  highlight?: string
  remove?: ChipRemoval | undefined
}): ReactElement {
  const hue = hueOf(name)
  const { high } = useContrast()
  return (
    <Box
      component="span"
      sx={theme => ({
        ...(high
          ? {
              // The text on the page's ground; the colour in a ring and a dot
              '--tint': color ?? `hsl(${String(hue)} 60% 45%)`,
              ...(color === null &&
                theme.applyStyles('dark', {
                  '--tint': `hsl(${String(hue)} 70% 70%)`
                })),
              color: 'text.primary',
              bgcolor: 'background.paper',
              border: '2px solid var(--tint)',
              gap: 0.5,
              '&::before': {
                content: '""',
                flexShrink: 0,
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: 'var(--tint)'
              }
            }
          : tinted(theme, labelTone(name, color))),
        display: 'inline-flex',
        alignItems: 'center',
        height: { xs: 24, sm: 20 },
        // Breakpoint rules outrank plain ones, so a removable one gets none.
        px: remove ? undefined : { xs: '10px', sm: 1 },
        borderRadius: 10,
        fontSize: 12,
        fontWeight: 500,
        lineHeight: 1,
        maxWidth: '100%',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        // A removable one sits in a field row, a size up past a phone, as on
        // the designs.
        ...(remove && {
          ...FIELD_PILL,
          height: { xs: 24, sm: FIELD_PILL.height },
          gap: { xs: '2px', sm: FIELD_PILL.gap },
          fontSize: { xs: 12, sm: FIELD_PILL.fontSize },
          pl: '10px',
          pr: { xs: '4px', sm: '6px' },
          fontWeight: { xs: 500, sm: 400 }
        })
      })}
    >
      {/* An inline-flex box puts no ellipsis on its own text. */}
      <Box
        component="span"
        // A line as tall as the text's, so its descenders are not cut.
        sx={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          minWidth: 0,
          lineHeight: '16px'
        }}
      >
        <Highlight text={name} query={highlight} />
      </Box>
      {remove && <ChipRemove {...remove} phone={{ size: 18, cross: 7 }} />}
    </Box>
  )
}

export function AvatarStack({
  size = 24,
  compact = false,
  children
}: {
  size?: number
  /** Keeps 24 px on a phone too, as in a timeline bar no higher than that. */
  compact?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={theme => ({
        display: 'flex',
        ml: 'auto',
        // A ring in the card's colour parts the avatars, as on the designs.
        '& > .MuiAvatar-root': {
          boxSizing: 'border-box',
          border: `2px solid ${theme.vars.palette.background.paper}`,
          fontSize: (10 / 24) * size,
          fontWeight: 500,
          letterSpacing: 0
        },
        // Solid, so the avatar it overlaps does not show through the tint.
        '& > [data-count]': {
          color: 'text.secondary',
          bgcolor: 'background.paper',
          backgroundImage: `linear-gradient(${theme.vars.palette.action.selected}, ${theme.vars.palette.action.selected})`
        },
        '& > * + *': { ml: '-6px' },
        // A task's people, a size up for a finger, as the phone designs.
        ...(size === 24 &&
          !compact && {
            [theme.breakpoints.down('sm')]: {
              '&& > .MuiAvatar-root': { width: 32, height: 32, fontSize: 12 },
              '& > * + *': { ml: '-8px' }
            }
          })
      })}
    >
      {children}
    </Box>
  )
}

export function Checklist({
  label,
  children
}: {
  label?: string
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        // A row is 32 px, 44 on a phone, its box on the section's edge, as
        // the designs.
        '& > li': {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: { xs: '12px', sm: '10px' },
          minHeight: { xs: 44, sm: 32 }
        },
        '& > li > .MuiCheckbox-root': { p: 0 },
        // A zero basis, or a long title wraps below its box.
        '& > li > button': { flex: '1 1 0', minWidth: 0 },
        '& ul': { flexBasis: '100%', pl: '26px' },
        // A done item is struck through and greyed, as on the designs.
        '& > li:has(> .Mui-checked) > button': {
          color: 'text.secondary',
          textDecoration: 'line-through'
        }
      }}
    >
      {children}
    </Box>
  )
}

/** The blue "+" line under a checklist that adds an item to it. */
export function ChecklistAdd({
  children,
  onClick,
  ref
}: {
  children: ReactNode
  onClick: () => void
  ref?: Ref<HTMLButtonElement>
}): ReactElement {
  return (
    <ButtonBase
      ref={ref}
      onClick={onClick}
      sx={{
        minHeight: 32,
        gap: '10px',
        justifyContent: 'flex-start',
        typography: 'body2',
        color: 'primary.main',
        '&:hover': { textDecoration: 'underline' },
        '&.Mui-focusVisible': {
          outline: 2,
          outlineColor: 'primary.main',
          borderRadius: '4px'
        }
      }}
    >
      <Icon icon={Plus} size={16} />
      {children}
    </ButtonBase>
  )
}

export function Row({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}
    >
      {children}
    </Box>
  )
}

interface ChipRemoval {
  label: string
  onClick: () => void
  disabled?: boolean
}

function ChipRemove({
  label,
  onClick,
  disabled = false,
  phone
}: ChipRemoval & {
  /** The button and its cross on a phone, smaller ones past it. */
  phone: { size: number; cross: number }
}): ReactElement {
  return (
    <ButtonBase
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      sx={{
        width: { xs: phone.size, sm: 16 },
        height: { xs: phone.size, sm: 16 },
        flex: 'none',
        borderRadius: '50%',
        color: 'inherit',
        opacity: 0.75,
        '&:hover, &:focus-visible': { opacity: 1, bgcolor: 'action.selected' },
        '& svg': {
          width: { xs: phone.cross, sm: 12 },
          height: { xs: phone.cross, sm: 12 }
        }
      }}
    >
      <Icon icon={Cross} size={12} />
    </ButtonBase>
  )
}

export function PersonChip({
  avatar,
  name,
  remove
}: {
  avatar: ReactNode
  name: string
  remove?: ChipRemoval | undefined
}): ReactElement {
  return (
    <Box
      component="span"
      sx={{
        height: { xs: 32, sm: FIELD_PILL.height },
        borderRadius: { xs: '16px', sm: FIELD_PILL.borderRadius },
        gap: { xs: '6px', sm: FIELD_PILL.gap },
        fontSize: { xs: 14, sm: FIELD_PILL.fontSize },
        display: 'inline-flex',
        alignItems: 'center',
        maxWidth: '100%',
        pl: '2px',
        pr: remove ? '6px' : '10px',
        bgcolor: 'action.hover',
        whiteSpace: 'nowrap',
        '& > .MuiAvatar-root': {
          width: { xs: 28, sm: 22 },
          height: { xs: 28, sm: 22 },
          fontSize: { xs: 12, sm: 9 }
        }
      }}
    >
      {avatar}
      <Tooltip title={name}>
        <Box
          component="span"
          sx={{ overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}
        >
          {name}
        </Box>
      </Tooltip>
      {remove && <ChipRemove {...remove} phone={{ size: 20, cross: 8 }} />}
    </Box>
  )
}
