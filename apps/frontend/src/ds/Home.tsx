import { Box, Link, Typography } from '@linagora/twake-mui'
import {
  useId,
  type ElementType,
  type ReactElement,
  type ReactNode
} from 'react'

import { MenuButton } from '@/ds/PhoneShell'

const LINE = 'divider'

/** The day and the greeting at the top of Home, its action at the end. */
export function HomeHeader({
  date,
  greeting,
  action
}: {
  date: string
  greeting: string
  action?: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: { xs: 'center', md: 'flex-start' },
        gap: 2
      }}
    >
      <MenuButton />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{ m: 0, mb: 0.5, fontSize: 14, color: 'text.secondary' }}
        >
          {date}
        </Typography>
        <Typography
          variant="h1"
          sx={{ m: 0, fontSize: 24, lineHeight: '32px', fontWeight: 500 }}
        >
          {greeting}
        </Typography>
      </Box>
      {/* A phone creates from its floating button. */}
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>{action}</Box>
    </Box>
  )
}

/** Counts that each open the page listing them, four across. */
export function CountLinks({
  label,
  linkComponent,
  counts
}: {
  label: string
  linkComponent: ElementType
  counts: {
    label: string
    value: number
    to: string
    tone?: 'error' | undefined
  }[]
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
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          md: 'repeat(4, minmax(0, 1fr))'
        },
        gap: { xs: 1, md: 1.5 }
      }}
    >
      {counts.map(count => (
        <li key={count.label}>
          <Link
            component={linkComponent}
            to={count.to}
            underline="none"
            sx={{
              height: { xs: 76, md: 88 },
              boxSizing: 'border-box',
              px: 2,
              py: { xs: 1.5, md: 1.75 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              border: 1,
              borderColor: LINE,
              borderRadius: 3,
              bgcolor: 'background.paper',
              '&:hover': { bgcolor: 'action.hover' }
            }}
          >
            <Box
              component="span"
              sx={{ fontSize: 14, color: 'text.secondary' }}
            >
              {count.label}
            </Box>
            <Box
              component="span"
              sx={{
                fontSize: { xs: 22, md: 24 },
                lineHeight: { xs: '28px', md: '32px' },
                fontWeight: 500,
                fontVariantNumeric: 'tabular-nums',
                color: count.tone === 'error' ? 'error.main' : 'text.primary'
              }}
            >
              {count.value}
            </Box>
          </Link>
        </li>
      ))}
    </Box>
  )
}

/** Home's two panels side by side, the first twice as wide. */
export function HomeColumns({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
        alignItems: 'stretch',
        gap: 3
      }}
    >
      {children}
    </Box>
  )
}

/** A bordered panel of Home, titled, with a link to its whole page. */
export function HomePanel({
  title,
  more,
  linkComponent,
  children
}: {
  title: string
  more: { label: string; to: string }
  linkComponent: ElementType
  children: ReactNode
}): ReactElement {
  const id = useId()
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={theme => ({
        minWidth: 0,
        border: 1,
        borderColor: LINE,
        borderRadius: 3,
        overflow: 'hidden',
        // A phone lists it open, from edge to edge, as the agenda.
        [theme.breakpoints.down('sm')]: { mx: -2, border: 0, borderRadius: 0 }
      })}
    >
      <Box
        sx={{
          height: 48,
          px: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <Typography
          id={id}
          variant="h2"
          sx={{ flex: 1, m: 0, fontSize: 15, fontWeight: 500 }}
        >
          {title}
        </Typography>
        <Link
          component={linkComponent}
          to={more.to}
          underline="hover"
          sx={{ fontSize: 14 }}
        >
          {more.label}
        </Link>
      </Box>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {children}
      </Box>
    </Box>
  )
}

/** A section of Home titled above its content, with a link to its page. */
export function HomeSection({
  title,
  more,
  linkComponent,
  children
}: {
  title: string
  more: { label: string; to: string }
  linkComponent: ElementType
  children: ReactNode
}): ReactElement {
  const id = useId()
  return (
    <Box component="section" aria-labelledby={id}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
        <Typography
          id={id}
          variant="h2"
          sx={{ flex: 1, m: 0, fontSize: 14, fontWeight: 500 }}
        >
          {title}
        </Typography>
        <Link
          component={linkComponent}
          to={more.to}
          underline="hover"
          sx={{ fontSize: 14 }}
        >
          {more.label}
        </Link>
      </Box>
      {children}
    </Box>
  )
}

/** Home's column of sections. */
export function HomeStack({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      sx={{
        maxWidth: 1210,
        display: 'flex',
        flexDirection: 'column',
        gap: 3
      }}
    >
      {children}
    </Box>
  )
}
