import { Box, Button, Dialog, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

/**
 * A picker on a phone, as its design: a sheet with the title and Done over
 * the search, then the options, and the footer under a line at its foot.
 */
export function PickerSheet({
  label,
  done,
  open,
  onClose,
  onOpened,
  search,
  footer,
  children
}: {
  label: string
  done: string
  open: boolean
  onClose: () => void
  onOpened: () => void
  search: ReactNode
  footer?: ReactNode
  children: ReactNode
}): ReactElement {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      // twake-mui fills a phone's screen; the theme docks it as a sheet.
      fullScreen={false}
      disableAutoFocus
      slotProps={{
        transition: { onEntering: onOpened },
        paper: { 'aria-label': label }
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flex: 'none',
          height: 52,
          pl: 3,
          pr: 1
        }}
      >
        <Typography
          component="h2"
          sx={{ flex: 1, fontSize: 18, fontWeight: 500 }}
        >
          {label}
        </Typography>
        <Button variant="text" onClick={onClose}>
          {done}
        </Button>
      </Box>
      {search}
      {children}
      {footer && (
        <Box
          sx={{
            flex: 'none',
            px: 3,
            py: 1.5,
            borderTop: 1,
            borderColor: 'divider',
            typography: 'caption',
            color: 'text.secondary'
          }}
        >
          {footer}
        </Box>
      )}
    </Dialog>
  )
}
