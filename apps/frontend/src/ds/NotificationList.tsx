import {
  Box,
  Button,
  Typography,
  useMediaQuery,
  useTheme
} from '@linagora/twake-mui'
import type {
  ComponentProps,
  ElementType,
  ReactElement,
  ReactNode
} from 'react'

import { phoneChips } from '@/ds/PageHeader'
import { tonal } from '@/ds/SettingsSection'

export function NotificationList({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={theme => ({
        maxWidth: 800,
        // A tablet shows each day as a card; a phone lists it open, from
        // edge to edge, as the agenda.
        [theme.breakpoints.down('md')]: {
          '& > section': {
            border: 1,
            borderColor: 'divider',
            borderRadius: 3,
            overflow: 'hidden'
          },
          '& > section li:last-of-type': { borderBottom: 0 }
        },
        [theme.breakpoints.down('sm')]: {
          '& > section': { mx: -2, border: 0, borderRadius: 0 },
          // ListSection's title already reaches the edges by itself.
          '& > section > h2': { mx: 0 }
        }
      })}
    >
      {children}
    </Box>
  )
}

export function TonalButton(
  props: Omit<ComponentProps<typeof Button>, 'variant' | 'sx'>
): ReactElement {
  return (
    <Button
      {...props}
      variant="text"
      sx={theme => ({
        ...tonal(theme),
        height: 36,
        borderRadius: 999,
        px: 2,
        fontSize: 14,
        fontWeight: 500,
        '&:hover': {
          bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.3)
        }
      })}
    />
  )
}

/** A phone's count of unread notifications, its action at the end. */
export function UnreadBar({
  count,
  action
}: {
  count: string
  action: ReactNode
}): ReactElement {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pt: 1 }}>
      <Typography
        color="textSecondary"
        sx={{ flex: 1, minWidth: 0, fontSize: 14 }}
      >
        {count}
      </Typography>
      {action}
    </Box>
  )
}

/** Toggles that narrow a list, one pressed at a time. */
export function FilterChips<Key extends string>({
  label,
  chips,
  value,
  onChange
}: {
  label: string
  chips: { key: Key; label: string }[]
  value: Key
  onChange: (key: Key) => void
}): ReactElement {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={theme => ({
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1,
        mb: 1,
        [theme.breakpoints.down('sm')]: phoneChips(theme, 'button')
      })}
    >
      {chips.map(chip => {
        const pressed = chip.key === value
        return (
          <Box
            key={chip.key}
            component="button"
            type="button"
            aria-pressed={pressed}
            onClick={() => {
              onChange(chip.key)
            }}
            sx={theme => ({
              height: 32,
              px: 1.5,
              border: 0,
              borderRadius: 2,
              cursor: 'pointer',
              font: 'inherit',
              fontSize: 13,
              color: pressed ? 'primary.main' : 'text.primary',
              bgcolor: pressed
                ? theme.alpha(theme.vars.palette.primary.main, 0.12)
                : 'action.hover',
              '&:focus-visible': {
                outline: `2px solid ${theme.vars.palette.primary.main}`,
                outlineOffset: 2
              }
            })}
          >
            {chip.label}
          </Box>
        )
      })}
    </Box>
  )
}

export function NotificationRow({
  label,
  leading,
  who,
  sentence,
  unread,
  task,
  excerpt,
  meta,
  actions,
  trailing
}: {
  label: string
  leading: ReactNode
  /** The start of the sentence that names who acted, set in bold. */
  who?: string | undefined
  sentence: string
  /** The name of the unread mark, or false once read. */
  unread: string | false
  task: ReactNode
  excerpt: string | null
  meta: ReactNode
  /** Shown while the row is hovered or focused. */
  actions?: ReactNode
  trailing: ReactNode
}): ReactElement {
  const named = who !== undefined && sentence.startsWith(who)
  // A phone opens the task from the row and has no room for its buttons.
  const phone = useMediaQuery(useTheme().breakpoints.down('md'))
  return (
    <Box
      component="li"
      aria-label={label}
      sx={{
        position: 'relative',
        display: 'flex',
        // The phone design tops the avatar and the cross with the sentence.
        alignItems: { xs: 'flex-start', sm: 'center' },
        gap: { xs: 1.5, sm: 2 },
        pl: 2,
        pr: { xs: 1, sm: 2 },
        py: 1.5,
        listStyle: 'none',
        borderBottom: 1,
        borderColor: 'divider',
        '&:hover, &:focus-within': { bgcolor: 'action.hover', borderRadius: 2 },
        '& .NotificationRow-actions': { opacity: 0 },
        '&:hover .NotificationRow-actions, &:focus-within .NotificationRow-actions':
          { opacity: 1 },
        '@media (hover: none)': {
          '& .NotificationRow-actions': { opacity: 1 }
        },
        '& a': { color: 'inherit', textDecoration: 'none' },
        '& > .MuiAvatar-root, & > * > .MuiAvatar-root': { fontSize: 12 },
        '& .NotificationRow-task a::after': {
          content: '""',
          position: 'absolute',
          inset: 0
        },
        '& a:focus-visible': { outline: 'none' },
        '& button, & time, & .NotificationRow-actions a': {
          position: 'relative',
          zIndex: 1
        }
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          width: 32,
          height: 32,
          borderRadius: '50%',
          bgcolor: 'action.hover',
          color: 'text.secondary'
        }}
      >
        {leading}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Typography noWrap sx={{ fontSize: 15 }}>
            {named ? (
              <>
                <Box component="strong" sx={{ fontWeight: 500 }}>
                  {who}
                </Box>
                {sentence.slice(who.length)}
              </>
            ) : (
              sentence
            )}
          </Typography>
          {unread && (
            <Box
              component="span"
              role="img"
              aria-label={unread}
              sx={{
                width: 8,
                height: 8,
                flexShrink: 0,
                borderRadius: '50%',
                bgcolor: 'primary.main'
              }}
            />
          )}
        </Box>
        <Typography
          className="NotificationRow-task"
          noWrap
          sx={{
            mt: 0.25,
            fontSize: { xs: 13, sm: 14 },
            color: { xs: 'text.secondary', sm: 'text.primary' }
          }}
        >
          {task}
        </Typography>
        {excerpt && (
          <Typography
            color="textSecondary"
            noWrap
            sx={{ fontSize: { xs: 13, sm: 14 }, fontStyle: 'italic' }}
          >
            {excerpt}
          </Typography>
        )}
        <Typography
          component="p"
          color="textSecondary"
          noWrap
          sx={{ mt: 0.25, fontSize: 12 }}
        >
          {meta}
        </Typography>
      </Box>
      {actions && !phone && (
        <Box
          className="NotificationRow-actions"
          sx={{ display: 'flex', gap: 0.5 }}
        >
          {actions}
        </Box>
      )}
      {trailing}
    </Box>
  )
}

export function RowAction({
  primary = false,
  linkComponent,
  to,
  onClick,
  children
}: {
  primary?: boolean
  linkComponent: ElementType
  to: string
  onClick: () => void
  children: ReactNode
}): ReactElement {
  return (
    <Button
      component={linkComponent}
      to={to}
      onClick={onClick}
      variant="text"
      sx={theme => ({
        ...(primary
          ? tonal(theme)
          : {
              bgcolor: 'background.default',
              color: 'text.primary',
              ...theme.applyStyles('dark', {
                bgcolor: 'rgba(255,255,255,.072)',
                '&:hover': { bgcolor: 'rgba(255,255,255,.12)' }
              })
            }),
        minWidth: 0,
        height: 32,
        px: 1.5,
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 500,
        whiteSpace: 'nowrap'
      })}
    >
      {children}
    </Button>
  )
}
