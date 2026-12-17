import {
  Box,
  Empty,
  ListSkeleton as TwakeListSkeleton
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { Icon, type IconProps } from '@/ds/Icon'

const FILLS_PAGE = 'data-fills-page'

/**
 * For the box a page scrolls in: each box down to the page's empty state
 * stretches, which leaves the state the room under the header to center in.
 */
export const CENTERS_EMPTY_STATE = {
  [`&:has([${FILLS_PAGE}]), & :has([${FILLS_PAGE}])`]: {
    display: 'flex',
    flexDirection: 'column'
  },
  [`& :has([${FILLS_PAGE}])`]: { flex: '1 0 auto' }
} as const

export function EmptyState({
  icon,
  title,
  text,
  action,
  compact = false,
  illustrated = false,
  tone = 'default',
  heading = false
}: {
  icon: IconProps['icon']
  title: string
  text?: string
  action?: ReactNode
  compact?: boolean
  /** small: a state in a section of a page, which does not center in the page. */
  illustrated?: boolean | 'small'
  tone?: 'default' | 'error'
  /** The title is the page's own, for a page that is only this state. */
  heading?: boolean
}): ReactElement {
  const badge = illustrated ? 100 : compact ? 40 : 64
  return (
    <Empty
      role={tone === 'error' ? 'alert' : 'status'}
      {...(illustrated === true && { [FILLS_PAGE]: '' })}
      iconLook={illustrated ? 'tile' : 'plain'}
      icon={
        illustrated ? (
          icon
        ) : (
          <Box
            aria-hidden
            sx={{
              width: badge,
              height: badge,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'action.hover',
              color: tone === 'error' ? 'error.main' : 'primary.main'
            }}
          >
            <Icon icon={icon} size={compact ? 18 : 28} />
          </Box>
        )
      }
      title={title}
      text={text}
      componentsProps={{
        title: {
          variant: compact ? 'body2' : 'h5',
          component: heading ? 'h1' : 'p',
          ...(illustrated === true && {
            sx: { m: 0, fontSize: 20, lineHeight: '28px', fontWeight: 500 }
          })
        },
        text: {
          variant: compact ? 'caption' : 'body2',
          component: 'p',
          ...(illustrated === true && {
            sx: { mt: 1, mb: 0, lineHeight: '20px' }
          })
        }
      }}
      // Empty sizes itself for its own padding, so ours must not add to it.
      sx={{
        boxSizing: 'border-box',
        width: '100%',
        p: compact ? 2 : { xs: 2, sm: 6 },
        '& .Empty-icon': {
          display: 'flex',
          height: badge,
          mb: compact ? 1 : 2
        },
        // The large tile of a page that is only this state, as its design.
        ...(illustrated === true && {
          '& .Empty-icon': { display: 'flex', height: badge, mb: 4 },
          '& .MuiButton-root': { height: 44, px: '18px' }
        })
      }}
    >
      {action && <Box sx={{ mt: illustrated === true ? 3 : 2 }}>{action}</Box>}
    </Empty>
  )
}

/** Twake's list placeholder, named for those who cannot see it. */
export function ListSkeleton({
  label,
  rows = 4
}: {
  label: string
  rows?: number
}): ReactElement {
  return (
    <Box role="progressbar" aria-label={label}>
      <TwakeListSkeleton count={rows} hasSecondary />
    </Box>
  )
}
