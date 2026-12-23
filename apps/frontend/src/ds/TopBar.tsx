import { Task } from '@linagora/twake-icons'
import { Box, styled, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { Icon } from '@/ds/Icon'

const TOP_BAR_HEIGHT = 64
const PHONE_BAR_HEIGHT = 48

export function TopBar({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      component="header"
      sx={theme => ({
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        flex: '0 0 auto',
        height: TOP_BAR_HEIGHT,
        px: 3,
        bgcolor: 'background.default',
        // The account is 24px at every width, its initials 12px on a phone as
        // in the phone design's bar.
        '& > .MuiIconButton-root:last-child .MuiAvatar-root': {
          width: 24,
          height: 24,
          fontSize: { xs: 12, lg: 11 }
        },
        // The phone design (Mobile page, banner 236:3767): the logo 8px from
        // the edge, the icons their 8px padding apart, the account 16px from
        // the other edge, and a divider under the bar, as twake-bar's.
        [theme.breakpoints.down('lg')]: {
          gap: 0,
          height: PHONE_BAR_HEIGHT,
          px: 1,
          bgcolor: 'background.paper',
          boxShadow: `inset 0 -1px 0 ${theme.vars.palette.divider}`,
          '& > .MuiIconButton-root': { p: 1 }
        }
      })}
    >
      {children}
    </Box>
  )
}

// twake-bar draws the app text logo 22px tall like the Twake wordmark, whose
// box is all capitals. Ours also holds the j's dot and descender: scaled up
// and moved down, its capitals and baseline meet the wordmark's.
// Below lg the bar is one 48px row, as the phone design (Mobile page, banner 236:3767):
// the app's logo and name, then the search, help, apps and the account.
export const PlatformBarFrame = styled('div')(({ theme }) => ({
  '& img[src*="project-text"]': { height: 26, transform: 'translateY(3px)' },
  [theme.breakpoints.down('lg')]: {
    '& [data-testid="twake-bar"]': {
      height: PHONE_BAR_HEIGHT,
      padding: '0 16px 0 8px',
      gap: 0
    },
    // The search slot's button, padded 8px as twake-bar's help and apps
    '& [data-testid="twake-bar"] > .MuiIconButton-root': { padding: 8 }
  }
}))

/** A phone bar's start, as the phone design: the app's logo and its name. */
export function PhoneBrand({
  icon,
  name
}: {
  icon: string
  name: string
}): ReactElement {
  return (
    <Box
      component="span"
      sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}
    >
      <Box
        component="img"
        src={icon}
        alt=""
        sx={{ width: 32, height: 32, flexShrink: 0 }}
      />
      {/* The design's app name: Inter bold 20.8px */}
      <Typography
        variant="h4"
        component="span"
        color="textPrimary"
        noWrap
        sx={{ fontSize: '1.3rem', fontWeight: 'fontWeightBold' }}
      >
        {name}
      </Typography>
    </Box>
  )
}

// The brand column lines up with the sidebar below it on wide screens.
export function BrandMark({ name }: { name: string }): ReactElement {
  return (
    <Box
      component="span"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        width: { lg: 204 },
        color: 'primary.main'
      }}
    >
      <Icon icon={Task} size={32} />
      <Typography
        variant="h5"
        component="span"
        color="textPrimary"
        noWrap
        sx={{ display: { xs: 'none', md: 'block' } }}
      >
        {name}
      </Typography>
    </Box>
  )
}

export function TopBarSearch({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    // All the room the bar leaves, as Twake Drive's search.
    <Box
      sx={{
        flex: '1 1 auto',
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        '& > :last-child': { flex: '1 1 auto', minWidth: 0 },
        '& input::-webkit-search-cancel-button': { display: 'none' }
      }}
    >
      {children}
    </Box>
  )
}
