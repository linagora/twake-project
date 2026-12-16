import {
  Box,
  Button,
  ButtonBase,
  LinearProgress,
  Skeleton,
  Tooltip,
  Typography
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

export function ProgressGrid({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: '1fr',
          md: 'repeat(2, minmax(0, 1fr))',
          lg: 'repeat(3, minmax(0, 1fr))'
        },
        alignItems: 'stretch',
        // The first card, the weeks' chart, takes two of the three columns.
        '& > :first-of-type': { gridColumn: { lg: 'span 2' } },
        pb: 2
      }}
    >
      {children}
    </Box>
  )
}

export function ProgressFailure({
  message,
  retry,
  onRetry
}: {
  message: string
  retry: string
  onRetry: () => void
}): ReactElement {
  return (
    <Box sx={{ py: 2 }}>
      <Typography role="alert" variant="body2" sx={{ mb: 1 }}>
        {message}
      </Typography>
      <Button variant="secondary" size="small" onClick={onRetry}>
        {retry}
      </Button>
    </Box>
  )
}

export function StatTiles({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      component="ul"
      sx={{
        display: 'grid',
        gap: { xs: 1, sm: 1.5 },
        gridTemplateColumns: {
          // Three tiles, then two wider ones, as the phone design.
          xs: 'repeat(6, minmax(0, 1fr))',
          sm: 'repeat(3, minmax(0, 1fr))',
          lg: 'repeat(5, minmax(0, 1fr))'
        },
        '& > li': { gridColumn: { xs: 'span 3', sm: 'auto' } },
        '& > li:nth-of-type(-n + 3)': {
          gridColumn: { xs: 'span 2', sm: 'auto' }
        },
        listStyle: 'none',
        m: 0,
        mb: 2,
        p: 0
      }}
    >
      {children}
    </Box>
  )
}

/** A count; with `action`, a button showing the tasks it counts. */
export function StatTile({
  label,
  value,
  tone = 'default',
  action
}: {
  label: string
  value: number
  tone?: 'default' | 'error' | undefined
  action?: { label: string; onClick: () => void } | undefined
}): ReactElement {
  const content = (
    <>
      <Typography
        color="textSecondary"
        component="span"
        sx={{ fontSize: 13, overflowWrap: 'anywhere' }}
      >
        {label}
      </Typography>
      <Typography
        component="span"
        sx={{
          fontSize: { xs: 24, sm: 28 },
          lineHeight: { xs: '32px', sm: '36px' },
          fontWeight: 500,
          color: tone === 'error' && value > 0 ? 'error.main' : 'text.primary'
        }}
      >
        {value}
      </Typography>
    </>
  )
  const tile = {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 0.5,
    p: { xs: '12px 14px', sm: '16px 20px' },
    borderRadius: '12px',
    bgcolor: 'background.default',
    textAlign: 'start'
  } as const
  return (
    <li>
      {action ? (
        <ButtonBase
          aria-label={action.label}
          onClick={action.onClick}
          sx={{
            ...tile,
            '&:hover': {
              boxShadow: theme =>
                `inset 0 0 0 1px ${theme.vars.palette.primary.main}`
            },
            '&.Mui-focusVisible': {
              outline: 2,
              outlineColor: 'primary.main',
              outlineOffset: 2
            }
          }}
        >
          {content}
        </ButtonBase>
      ) : (
        <Box sx={tile}>{content}</Box>
      )}
    </li>
  )
}

export function ProgressCard({
  title,
  children
}: {
  title: string
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="section"
      aria-label={title}
      sx={{
        p: { xs: '14px 16px', sm: '20px' },
        border: 1,
        borderColor: 'divider',
        borderRadius: '12px',
        bgcolor: 'background.paper',
        minWidth: 0
      }}
    >
      <Typography
        component="h2"
        sx={{
          fontSize: { xs: 14, sm: 15 },
          fontWeight: 500,
          lineHeight: '22px',
          mb: { xs: 1.5, sm: 2 }
        }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  )
}

/** A name, its count and share, over a bar as long as the share. */
export function ShareBar({
  name,
  count,
  percent,
  share,
  label,
  tone = 'primary'
}: {
  name: ReactNode
  /** Shown at the end of the line as "4 · 40%", the count in bold. */
  count: number
  percent: string
  share: number
  /** What a screen reader says for the line. */
  label: string
  tone?: 'primary' | 'success'
}): ReactElement {
  return (
    <Box component="li" aria-label={label} sx={{ listStyle: 'none' }}>
      <Box
        aria-hidden
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          minHeight: 24,
          mb: 0.75
        }}
      >
        <Typography
          variant="body2"
          noWrap
          component="span"
          sx={{ minWidth: 0 }}
        >
          {name}
        </Typography>
        <Typography
          color="textSecondary"
          component="span"
          sx={{
            flexShrink: 0,
            fontSize: 13,
            fontVariantNumeric: 'tabular-nums',
            '& strong': { fontWeight: 600, color: 'text.primary' }
          }}
        >
          <strong>{count}</strong> · {percent}
        </Typography>
      </Box>
      <Box
        aria-hidden
        sx={{
          height: 6,
          borderRadius: 999,
          bgcolor: 'background.default',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            height: '100%',
            width: `${String(Math.round(share * 100))}%`,
            minWidth: share > 0 ? 4 : 0,
            borderRadius: 999,
            bgcolor: `${tone}.main`
          }}
        />
      </Box>
    </Box>
  )
}

export function ShareBars({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      component="ul"
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, m: 0, p: 0 }}
    >
      {children}
    </Box>
  )
}

const BAR_AREA = 120

/** One bar per week, the count above it and the week below it. */
export function WeekBars({
  weeks,
  label
}: {
  weeks: {
    key: string
    done: number
    /** Under the bar, such as "Oct 6", and `tiny` ("10/6") on phones. */
    short: string
    tiny: string
    /** The bar's tooltip, and what a screen reader says for it. */
    long: string
    current: boolean
  }[]
  label: string
}): ReactElement {
  const most = Math.max(1, ...weeks.map(week => week.done))
  return (
    <Box
      component="ol"
      aria-label={label}
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${String(weeks.length)}, minmax(0, 1fr))`,
        gap: { xs: 0.5, sm: 1 },
        alignItems: 'end',
        m: 0,
        p: 0,
        listStyle: 'none'
      }}
    >
      {weeks.map(week => (
        <Tooltip key={week.key} title={week.long} disableInteractive>
          <Box
            component="li"
            aria-label={week.long}
            tabIndex={0}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.5,
              borderRadius: 1,
              '&:focus-visible': {
                outline: 2,
                outlineColor: 'primary.main'
              }
            }}
          >
            <Typography
              aria-hidden
              variant="caption"
              sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
            >
              {week.done}
            </Typography>
            <Box
              aria-hidden
              sx={{
                width: '100%',
                maxWidth: 32,
                height: Math.max(2, Math.round((week.done / most) * BAR_AREA)),
                borderRadius: '4px 4px 0 0',
                bgcolor: week.done > 0 ? 'primary.main' : 'divider',
                opacity: week.current || week.done === 0 ? 1 : 0.55
              }}
            />
            <Typography
              aria-hidden
              variant="caption"
              color={week.current ? 'textPrimary' : 'textSecondary'}
              noWrap
              sx={{
                maxWidth: '100%',
                fontSize: { xs: 11, sm: 12 },
                fontWeight: week.current ? 600 : undefined
              }}
            >
              <Box
                component="span"
                sx={{ display: { xs: 'none', sm: 'inline' } }}
              >
                {week.short}
              </Box>
              <Box component="span" sx={{ display: { sm: 'none' } }}>
                {week.tiny}
              </Box>
            </Typography>
          </Box>
        </Tooltip>
      ))}
    </Box>
  )
}

export function WeekBarsSkeleton({ label }: { label: string }): ReactElement {
  return (
    <Box
      role="progressbar"
      aria-label={label}
      sx={{ display: 'flex', alignItems: 'end', gap: 1, height: BAR_AREA + 40 }}
    >
      {[40, 70, 55, 90, 30, 80, 60, 100].map((height, index) => (
        <Skeleton
          key={index}
          variant="rounded"
          height={`${String(height)}%`}
          sx={{ flex: 1 }}
        />
      ))}
    </Box>
  )
}

/** A percent field's value, with a thin bar of how far it is under it. */
export function PercentMeter({
  value,
  children
}: {
  value: number | null
  children: ReactNode
}): ReactElement {
  return (
    <Box sx={{ display: 'grid', gap: 0.5, width: '100%', maxWidth: 220 }}>
      {children}
      {value !== null && (
        <LinearProgress
          variant="determinate"
          value={value}
          aria-hidden
          sx={{ height: 4, borderRadius: 2 }}
        />
      )}
    </Box>
  )
}
