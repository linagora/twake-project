import { Right } from '@linagora/twake-icons'
import {
  Box,
  Chip,
  LinearProgress,
  Tooltip,
  Typography,
  type Theme
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { useContrast } from '@/ds/contrast'
import { Icon } from '@/ds/Icon'
import { COVER_RADIUS } from '@/ds/Pictures'
import { pill } from '@/ds/SettingsSection'

export const CARD = {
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

export function CardGridTitle({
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
      sx={theme => ({
        mb: 2,
        [theme.breakpoints.down('sm')]: {
          mb: 1,
          fontSize: 12,
          fontWeight: 500,
          letterSpacing: 0.5,
          lineHeight: '15.8px'
        }
      })}
    >
      {children}
    </Typography>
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
  heading = 'h2',
  chevron = false
}: {
  /** The share of tasks done, 0 to 100: a bar from sm to lg once above 0. */
  done?: number
  label: string
  title: ReactNode
  /** h3 under a section's own heading. */
  heading?: 'h2' | 'h3'
  icon: ReactNode
  /** Where the board belongs; the line stays, empty, without it, unless null. */
  subtitle?: string | null | undefined
  /** A phone's arrow at the end of the name's row, where the card only opens. */
  chevron?: boolean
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
                sx={theme => ({
                  minWidth: 0,
                  fontWeight: 500,
                  [theme.breakpoints.down('sm')]: { letterSpacing: 0.25 }
                })}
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
                // Where the menu always shows, it keeps the corner.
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
          {subtitle !== null && (
            <Typography
              variant="caption"
              component="p"
              color="textSecondary"
              noWrap
              sx={{ minHeight: '1lh' }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
        {chevron && (
          <Box
            aria-hidden
            sx={{
              display: { xs: 'flex', sm: 'none' },
              color: 'text.secondary'
            }}
          >
            <Icon icon={Right} size={16} />
          </Box>
        )}
      </Box>
      {done > 0 && (
        <LinearProgress
          variant="determinate"
          value={done}
          aria-hidden
          sx={{
            display: { xs: 'none', sm: 'block', lg: 'none' },
            height: 4,
            borderRadius: 2,
            bgcolor: 'action.hover'
          }}
        />
      )}
      <Box
        sx={theme => ({
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          minHeight: 24,
          mt: 'auto',
          // Only an archived card has a footer action, Unarchive.
          ...(footerAction && {
            [theme.breakpoints.down('sm')]: {
              pt: '10px',
              borderTop: 1,
              borderColor: 'divider',
              '& .MuiTypography-caption': { fontSize: 13 },
              '&& .MuiButton-root': pill(theme)
            }
          })
        })}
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
            sx={theme => ({
              flexShrink: 0,
              maxWidth: '100%',
              [theme.breakpoints.down('sm')]: {
                fontWeight: 500,
                letterSpacing: 0.5
              }
            })}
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
              '& .MuiButton-root': { minWidth: 0, px: 0.5, gap: 0.75 },
              '& .MuiButton-startIcon': { m: 0 }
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
