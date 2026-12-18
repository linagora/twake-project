import { WarningCircle } from '@linagora/twake-icons'
import { Alert, capitalize, Snackbar, styled } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { toned } from '@/ds/Columns'
import { useContrast } from '@/ds/contrast'
import { Icon } from '@/ds/Icon'

// twake-mui's alert severities; `primary` is the default one.
const SEVERITIES = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'error'
] as const

/** The bottom of a phone screen that is free of its home indicator. */
export const PHONE_BOTTOM = 'env(safe-area-inset-bottom, 0px)'

/** The room a phone screen keeps at its bottom for its floating button. */
export const FAB_ROOM = '--fabRoom'

// Above the floating button of phones. An alert's tint is see-through and a
// toast sits over the page, so the tint is mixed into the paper instead.
export const Toast = styled(Snackbar)(({ theme }) => ({
  [theme.breakpoints.down('lg')]: {
    bottom: `calc(var(${FAB_ROOM}, 0px) + ${PHONE_BOTTOM} + ${theme.spacing(1)})`
  },
  '& .MuiAlert-standard': { boxShadow: theme.vars.shadows[6] },
  ...Object.fromEntries(
    SEVERITIES.map(severity => [
      `& .MuiAlert-standard.MuiAlert-color${capitalize(severity)}`,
      {
        backgroundColor: `color-mix(in srgb, ${theme.vars.palette[severity].main} 12%, ${theme.vars.palette.background.paper})`,
        ...theme.applyStyles('dark', {
          backgroundColor: `color-mix(in srgb, ${theme.vars.palette[severity].main} 24%, ${theme.vars.palette.background.paper})`
        })
      }
    ])
  )
}))

/** A notice that leaves after a while, or once closed; a click away keeps it. */
export function NoticeToast({
  severity,
  onClose,
  children
}: {
  severity: 'info' | 'error'
  onClose: () => void
  children: ReactNode
}): ReactElement {
  return (
    <Toast
      open
      autoHideDuration={6000}
      onClose={(_, reason) => {
        if (reason !== 'clickaway') onClose()
      }}
    >
      <Alert
        severity={severity}
        role={severity === 'info' ? 'status' : 'alert'}
      >
        {children}
      </Alert>
    </Toast>
  )
}

/** A warning that stays while its cause lasts, as being offline. */
export function WarningToast({
  open,
  children
}: {
  open: boolean
  children: ReactNode
}): ReactElement {
  const { high } = useContrast()
  return (
    <Toast
      open={open}
      sx={theme => ({
        [theme.breakpoints.down('sm')]: {
          left: theme.spacing(2),
          right: theme.spacing(2),
          bottom: `calc(var(${FAB_ROOM}, 0px) + ${PHONE_BOTTOM} + ${theme.spacing(3)})`
        }
      })}
    >
      <Alert
        severity="warning"
        role="status"
        icon={<Icon icon={WarningCircle} size={16} />}
        sx={theme => ({
          // Its text in the designs' amber; the toast mixes its own ground.
          ...toned(theme, 'warning', high),
          width: '100%',
          alignItems: 'flex-start',
          gap: 1.5,
          py: '14px',
          px: 2,
          borderRadius: '12px',
          fontSize: 14,
          lineHeight: '20px',
          '& .MuiAlert-icon': { m: 0, p: 0, pt: '2px', color: 'inherit' },
          '& .MuiAlert-message': { p: 0 }
        })}
      >
        {children}
      </Alert>
    </Toast>
  )
}
