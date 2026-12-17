import { Cross } from '@linagora/twake-icons'
import {
  Box,
  Button,
  Dialog,
  IconButton,
  Typography
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { Icon } from '@/ds/Icon'

export type SheetClose = { done: string } | { close: string }

/**
 * A picker that sets many people closes from Done and shows boxes; one of
 * labels closes from a cross and shows checks, as their designs.
 */
export function PickerSheet({
  label,
  closeWith,
  open,
  onClose,
  search,
  footer,
  children
}: {
  label: string
  closeWith: SheetClose
  open: boolean
  onClose: () => void
  search: ReactNode
  footer?: ReactNode
  children: ReactNode
}): ReactElement {
  const boxes = 'done' in closeWith
  return (
    <Dialog
      open={open}
      onClose={onClose}
      // twake-mui fills a phone's screen; the theme docks it as a sheet.
      fullScreen={false}
      slotProps={{ paper: { 'aria-label': label } }}
      sx={theme => ({
        '& .picker-search': {
          px: boxes ? 2 : 3,
          '& form': {
            height: 44,
            borderRadius: 100,
            border: 0,
            bgcolor: 'action.hover',
            boxShadow: 'none'
          }
        },
        '& .MuiMenuItem-root': { minHeight: boxes ? 56 : 52 },
        ...(boxes && {
          '& .picker-check': {
            width: 20,
            height: 20,
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: '4px',
            border: `2px solid ${theme.vars.palette.text.secondary}`,
            '& svg': { width: 12, height: 12 }
          },
          '& [aria-checked="true"] .picker-check': {
            border: 0,
            bgcolor: 'primary.main',
            color: 'primary.contrastText'
          }
        })
      })}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flex: 'none',
          height: 52,
          pl: 3,
          pr: boxes ? 1 : 1.5
        }}
      >
        <Typography
          component="h2"
          className="u-ellipsis"
          sx={{ flex: 1, fontSize: 18, fontWeight: 500 }}
        >
          {label}
        </Typography>
        {'done' in closeWith ? (
          <Button variant="text" onClick={onClose}>
            {closeWith.done}
          </Button>
        ) : (
          <IconButton aria-label={closeWith.close} onClick={onClose}>
            <Icon icon={Cross} size={16} />
          </IconButton>
        )}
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
