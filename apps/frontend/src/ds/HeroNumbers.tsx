import { Box, Typography, type Theme } from '@linagora/twake-mui'
import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type ReactElement,
  type ReactNode
} from 'react'

import { motion, MOTION_MS, useReducedMotion } from '@/ds/motion'

/**
 * A number that counts up or down to its new value. It draws in the DOM, not
 * by rendering every frame.
 */
export function CountUp({
  value,
  format = String
}: {
  value: number
  format?: (value: number) => string
}): ReactElement {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const drawn = useRef(value)
  const formatted = useEffectEvent((at: number) => format(Math.round(at)))
  // Before the paint, so that the new value never flashes first.
  useLayoutEffect(() => {
    const text = ref.current?.firstChild
    const from = drawn.current
    if (!text || reduced || from === value) {
      drawn.current = value
      return
    }
    let frame = 0
    let start: number | null = null
    const draw = (now: number) => {
      start ??= now
      const progress = Math.min(1, (now - start) / MOTION_MS)
      drawn.current =
        progress === 1
          ? value
          : from + (value - from) * (1 - (1 - progress) ** 3)
      text.nodeValue = formatted(drawn.current)
      if (progress < 1) frame = requestAnimationFrame(draw)
    }
    text.nodeValue = formatted(from)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [value, reduced])
  return <span ref={ref}>{format(value)}</span>
}

export function HeroStats({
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
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'flex',
        flexWrap: 'wrap',
        columnGap: { xs: 2, sm: 2.5 },
        rowGap: 0.5
      }}
    >
      {children}
    </Box>
  )
}

const tint = (theme: Theme) => theme.alpha(theme.vars.palette.error.main, 0.12)

// A count that calls for action, such as the late tasks, on a red tint over
// the page's own ground: over a cover, the red would fall short of contrast.
const ALERT_PILL = (theme: Theme) => ({
  px: 0.75,
  borderRadius: 1,
  color: theme.vars.palette.error.main,
  backgroundColor: theme.vars.palette.background.paper,
  backgroundImage: `linear-gradient(${tint(theme)}, ${tint(theme)})`
})

/** A count and what it counts, on a red tint. */
export function AlertCount({
  value,
  label
}: {
  value: number
  label: string
}): ReactElement {
  return (
    <Typography variant="body2" noWrap sx={ALERT_PILL}>
      <strong>{value}</strong> {label}
    </Typography>
  )
}

/** A number then what it counts, or a label then a value when `before`. */
export function HeroStat({
  value,
  label,
  before = false,
  tone
}: {
  value: ReactNode
  label: string
  before?: boolean
  tone?: 'error' | undefined
}): ReactElement {
  const strong = (
    <Box
      component="strong"
      sx={{
        fontWeight: 600,
        color: tone === 'error' ? 'inherit' : 'text.primary',
        fontVariantNumeric: 'tabular-nums'
      }}
    >
      {value}
    </Box>
  )
  return (
    <Typography
      component="li"
      variant="body2"
      color="textSecondary"
      sx={[{ whiteSpace: 'nowrap' }, tone === 'error' && ALERT_PILL]}
    >
      {before ? (
        <>
          {label} {strong}
        </>
      ) : (
        <>
          {strong} {label}
        </>
      )}
    </Typography>
  )
}

/**
 * A phone's numbers, as the design: one card with the share done, its bar,
 * then the late count once some are late.
 */
export function PhoneProgressCard({
  done,
  bar,
  late
}: {
  done: string
  bar: ReactNode
  late?: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        flex: '1 1 100%',
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 1.5,
        borderRadius: 3,
        bgcolor: 'background.default',
        // Its track stands out from the card's grey.
        '& [role="progressbar"]': {
          flex: '1 1 auto',
          width: 'auto',
          bgcolor: 'action.selected'
        }
      }}
    >
      <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
        {done}
      </Typography>
      {bar}
      {late && (
        <>
          <Box
            aria-hidden
            sx={{ width: '1px', height: 20, bgcolor: 'divider' }}
          />
          {late}
        </>
      )}
    </Box>
  )
}

/** The share of done, started and late tasks, as one bar. */
export function ProgressSegments({
  label,
  text,
  done,
  started = 0,
  late = 0,
  width = 128,
  single = false
}: {
  label: string
  text: string
  /** Shares of the whole, from 0 to 1. */
  done: number
  started?: number
  late?: number
  width?: number
  /** The done share alone, thin and blue, as a phone shows it. */
  single?: boolean
}): ReactElement {
  const segments = single
    ? ([['primary.main', done]] as const)
    : ([
        ['success.main', done],
        ['primary.main', started],
        ['error.main', late]
      ] as const)
  return (
    <Box
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(done * 100)}
      aria-valuetext={text}
      sx={{
        display: 'flex',
        flex: 'none',
        width,
        height: single ? 4 : 6,
        borderRadius: 3,
        overflow: 'hidden',
        bgcolor: 'background.default'
      }}
    >
      {segments.map(([color, share]) => (
        <Box
          key={color}
          sx={theme => ({
            width: `${String(share * 100)}%`,
            bgcolor: color,
            ...motion(theme, ['width'])
          })}
        />
      ))}
    </Box>
  )
}
