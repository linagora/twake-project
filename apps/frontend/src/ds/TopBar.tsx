import { Task, TwakeWorkplace } from '@linagora/twake-icons'
import { Box, styled, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { Icon } from '@/ds/Icon'
import { useNarrowScreen } from '@/ds/PhoneShell'

const TOP_BAR_HEIGHT = 64
const PHONE_BAR_HEIGHT = 48

export function TopBar({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1, lg: 2 },
        flex: '0 0 auto',
        height: { xs: PHONE_BAR_HEIGHT, lg: TOP_BAR_HEIGHT },
        px: { xs: 1, lg: 3 },
        bgcolor: { xs: 'background.paper', lg: 'background.default' },
        // The phone design's account is 32 px, twake-mui's small avatar 24.
        '& > .MuiIconButton-root:last-child .MuiAvatar-root': {
          width: { xs: 32, lg: 24 },
          height: { xs: 32, lg: 24 },
          fontSize: { xs: 12, lg: 11 }
        }
      }}
    >
      {children}
    </Box>
  )
}

// twake-bar draws the app text logo 22px tall like the Twake wordmark, whose
// box is all capitals. Ours also holds the j's dot and descender: scaled up
// and moved down, its capitals and baseline meet the wordmark's.
// Below lg the bar is one 48px row, as the phone design: the Workplace logo,
// the menu and the search, then the account alone.
export const PlatformBarFrame = styled('div')(({ theme }) => ({
  '& img[src*="project-text"]': { height: 26, transform: 'translateY(3px)' },
  [theme.breakpoints.down('lg')]: {
    '& [data-testid="twake-bar"]': {
      height: PHONE_BAR_HEIGHT,
      padding: '0 8px',
      gap: 8
    },
    '& [data-testid="twake-bar-home"]': { margin: 0, padding: '0 4px' },
    '& [data-testid="twake-bar"] > div:last-child': {
      '& > :not(:last-child)': { display: 'none' },
      '&& .MuiIconButton-root': { margin: 0, padding: '0 4px' }
    }
  }
}))

// The brand column lines up with the sidebar below it on wide screens.
export function BrandMark({ name }: { name: string }): ReactElement {
  const narrow = useNarrowScreen()
  // The phone design shows the Workplace logo alone, as twake-bar does.
  if (narrow)
    return (
      <Box component="span" sx={{ display: 'flex', px: 0.5 }}>
        <Icon icon={TwakeWorkplace} size={32} />
      </Box>
    )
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
