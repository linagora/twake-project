import {
  Box,
  ButtonBase,
  Chip,
  LinearProgress,
  Tooltip,
  Typography,
  type Theme
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { ICON } from '@/ds/BoardIcon'
import { useContrast } from '@/ds/contrast'
import { COVER_RADIUS } from '@/ds/Pictures'

const CARD = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
  p: 1.75,
  borderRadius: COVER_RADIUS,
  border: 1,
  transition: 'border-color 120ms, box-shadow 120ms'
} as const

export function CardGrid({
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
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(auto-fill, minmax(240px, 1fr))'
        },
        // Every row as tall as the tallest, the create card's too. A phone's
        // single column fits each card, as the design.
        gridAutoRows: { xs: 'auto', sm: '1fr' },
        gap: 1.75,
        m: 0,
        p: 0,
        listStyle: 'none'
      }}
    >
      {children}
    </Box>
  )
}

// `title` is a link that stretches over the whole card; the controls sit
// above that stretch so they keep their own click.
export function BoardCard({
  label,
  title,
  icon,
  subtitle,
  flag,
  chip,
  meta,
  forYou,
  late,
  members,
  menu,
  star,
  starred,
  footerAction,
  done = 0,
  heading = 'h2'
}: {
  /** The share of tasks done, from 0 to 100: a bar below lg once above 0. */
  done?: number
  label: string
  title: ReactNode
  /** h3 under a section's own heading. */
  heading?: 'h2' | 'h3'
  icon: ReactNode
  /** Where the board belongs; the line stays, empty, without it. */
  subtitle?: string | undefined
  /** A short word next to the title, such as "New". */
  flag?: string | undefined
  /** After `meta`, such as a template's. */
  chip?: ReactNode
  meta: string
  /** Beside `meta`, in the primary tint, such as "2 for you". */
  forYou?: string | undefined
  /** How many tasks are late, in the error tint. */
  late?: string | undefined
  members?: ReactNode
  /** At the top right, shown on hover or focus; touch screens always show it. */
  menu?: ReactNode
  /** After the name: always there when `starred`, else shown as the menu. */
  star?: ReactNode
  starred: boolean
  footerAction?: ReactNode
}): ReactElement {
  const { high } = useContrast()
  return (
    <Box
      component="li"
      aria-label={label}
      sx={{
        ...CARD,
        position: 'relative',
        minWidth: 0,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        '&:hover': { borderColor: 'primary.main', boxShadow: 1 },
        '&:has(a:focus-visible)': {
          outline: high ? 3 : 2,
          outlineColor: high ? 'text.primary' : 'primary.main',
          outlineOffset: 2
        },
        '& a': { color: 'text.primary', textDecoration: 'none' },
        '& a::after': { content: '""', position: 'absolute', inset: 0 },
        '& a:focus-visible': { outline: 'none' },
        '& [data-above]': { position: 'relative', zIndex: 1 },
        '& [data-card-menu]': { opacity: 0, transition: 'opacity 120ms' },
        // An open menu keeps an unstarred star shown.
        '&:hover [data-card-menu], &:focus-within [data-card-menu], &:has([aria-expanded="true"]) [data-card-menu]':
          { opacity: 1 },
        '@media (hover: none)': { '& [data-card-menu]': { opacity: 1 } }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        {icon}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              // The hidden controls lie over the name's end, so the name
              // keeps the row; only what always shows takes its room.
              pr: star && starred ? 3 : 0,
              '@media (hover: none)': {
                pr: menu && star ? 9 : menu || star ? 4 : 0
              }
            }}
          >
            <Tooltip title={label} placement="top-start">
              <Typography
                variant="body2"
                component={heading}
                noWrap
                sx={{
                  minWidth: 0,
                  fontWeight: 500,
                  fontSize: { xs: 15, sm: 14 }
                }}
              >
                {title}
              </Typography>
            </Tooltip>
            {flag && (
              <Chip
                size="small"
                color="primary"
                label={flag}
                sx={{ flexShrink: 0, height: 20, fontWeight: 600 }}
              />
            )}
            <Box
              sx={{
                position: 'absolute',
                zIndex: 1,
                top: (theme: Theme) => theme.spacing(1.75),
                right: (theme: Theme) => theme.spacing(1.75),
                height: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                '& .MuiIconButton-root': { p: 0.25 },
                '& > [data-card-menu]': { bgcolor: 'background.paper' },
                // Where the menu always shows, it keeps the corner, in finger
                // sized buttons.
                '@media (hover: none)': {
                  flexDirection: 'row-reverse',
                  height: 36,
                  right: (theme: Theme) => theme.spacing(1),
                  '& .MuiIconButton-root': { p: 1 }
                }
              }}
            >
              {menu && <Box data-card-menu="">{menu}</Box>}
              {star && (
                <Box
                  data-card-menu={starred ? undefined : ''}
                  sx={{ display: 'flex' }}
                >
                  {star}
                </Box>
              )}
            </Box>
          </Box>
          <Typography
            variant="caption"
            component="p"
            color="textSecondary"
            noWrap
            sx={{ minHeight: '1lh' }}
          >
            {subtitle}
          </Typography>
        </Box>
      </Box>
      {done > 0 && (
        <LinearProgress
          variant="determinate"
          value={done}
          aria-hidden
          sx={{
            display: { lg: 'none' },
            height: 4,
            borderRadius: 2,
            bgcolor: 'action.hover'
          }}
        />
      )}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          minHeight: 24,
          mt: 'auto'
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            minWidth: 0,
            mr: 'auto'
          }}
        >
          <Typography
            variant="caption"
            color="textSecondary"
            noWrap
            // Keeps its width while the chip beside it shrinks, then ends in
            // an ellipsis rather than run under the footer action.
            sx={{ flexShrink: 0, maxWidth: '100%' }}
          >
            {meta}
          </Typography>
          {forYou && <TintChip label={forYou} tint="primary" />}
          {late && <TintChip label={late} tint="error" />}
        </Box>
        {chip}
        {footerAction && (
          <Box
            data-above=""
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              '& .MuiButton-root': { minWidth: 0, px: 0.5 }
            }}
          >
            {footerAction}
          </Box>
        )}
        {members && (
          <Box data-above="" sx={{ flexShrink: 0 }}>
            {members}
          </Box>
        )}
      </Box>
    </Box>
  )
}

function TintChip({
  label,
  tint
}: {
  label: string
  tint: 'primary' | 'error'
}): ReactElement {
  return (
    <Chip
      size="small"
      label={label}
      // Cut short before the open count beside it, on a narrow card.
      sx={{
        minWidth: 0,
        height: 20,
        fontSize: 11,
        color: `${tint}.main`,
        bgcolor: (theme: Theme) =>
          theme.alpha(theme.vars.palette[tint].main, 0.12)
      }}
    />
  )
}

export function CreateCard({
  icon,
  title,
  text,
  onClick
}: {
  icon: ReactNode
  title: string
  text: string
  onClick: () => void
}): ReactElement {
  const { high } = useContrast()
  return (
    <Box component="li" sx={{ minWidth: 0, display: 'flex' }}>
      <ButtonBase
        onClick={onClick}
        sx={{
          ...CARD,
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 1.25,
          textAlign: 'left',
          bgcolor: 'background.default',
          // High contrast wants a 3:1 edge, and in both schemes the grey is
          // too close to the page to give one.
          borderColor: high ? 'divider' : 'transparent',
          '&:hover': { borderColor: 'primary.main' }
        }}
      >
        <Box
          sx={{
            ...ICON,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'primary.main',
            bgcolor: 'background.paper'
          }}
        >
          {icon}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            component="span"
            color="textPrimary"
            noWrap
            sx={{ display: 'block', fontWeight: 500 }}
          >
            {title}
          </Typography>
          <Typography
            variant="caption"
            component="span"
            color="textSecondary"
            sx={{
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: 3,
              overflow: 'hidden'
            }}
          >
            {text}
          </Typography>
        </Box>
      </ButtonBase>
    </Box>
  )
}

export function TileGrid({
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
        display: 'grid',
        gap: 2,
        gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))'
      }}
    >
      {children}
    </Box>
  )
}

export function Tile({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        p: 2,
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        '&:focus-within, &:hover': { borderColor: 'primary.main' }
      }}
    >
      {children}
    </Box>
  )
}
