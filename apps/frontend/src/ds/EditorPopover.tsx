import { Left } from '@linagora/twake-icons'
import {
  Box,
  Dialog,
  IconButton,
  Popover,
  Typography,
  useMediaQuery,
  useTheme
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { Icon } from '@/ds/Icon'

// The height of a phone's app bar, which an editor's page leaves in view.
const PHONE_APP_BAR = 48

/**
 * A form that edits one property of a task: a popover by what opened it, and
 * on a phone a page of its own under the app bar, titled, with a way back.
 */
export function EditorPopover({
  label,
  subtitle,
  back,
  anchor,
  onClose,
  onSubmit,
  children
}: {
  label: string
  /** On a phone, what is edited, under the title. */
  subtitle?: string
  /** On a phone, the name of the button back to the task. */
  back: string
  anchor: HTMLElement | null
  onClose: () => void
  onSubmit: () => void
  children: ReactNode
}): ReactElement {
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'))
  const form = (
    <Box
      component="form"
      onSubmit={event => {
        event.preventDefault()
        // React bubbles it out of the portal, into a form around the anchor.
        event.stopPropagation()
        onSubmit()
      }}
      sx={{
        display: 'grid',
        alignContent: 'start',
        '& .MuiFormControlLabel-label': { typography: 'body2' },
        // A link or a text button opens more, from the start of its line.
        '& > .MuiButton-text, & > .MuiLink-button': { justifySelf: 'start' },
        ...(phone
          ? {
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              gap: 2,
              p: '16px 24px 24px',
              // The actions draw their own line on a phone.
              '& > .MuiDivider-root:has(+ .editorActions)': { display: 'none' }
            }
          : {
              p: 1.5,
              gap: 1,
              // twake-mui makes small fields 48px high, MUI's own 40px fit here
              '& .MuiInputBase-sizeSmall:not(.MuiInputBase-multiline) .MuiInputBase-input':
                { py: '8.5px' },
              '& .MuiInputLabel-sizeSmall:not(.MuiInputLabel-shrink)': {
                transform: 'translate(14px, 9px) scale(1)'
              }
            })
      }}
    >
      {children}
    </Box>
  )
  if (phone)
    return (
      <Dialog
        open={anchor !== null}
        onClose={onClose}
        fullScreen
        // The app bar stays in view above the page, as the design.
        sx={{ top: PHONE_APP_BAR }}
        slotProps={{
          backdrop: { invisible: true },
          paper: { 'aria-label': label }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flex: 'none',
            height: 56,
            px: 1,
            borderBottom: 1,
            borderColor: 'divider'
          }}
        >
          <IconButton
            aria-label={back}
            onClick={onClose}
            sx={{ width: 40, height: 40, p: 0 }}
          >
            <Icon icon={Left} size={16} />
          </IconButton>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              component="h1"
              sx={{ fontSize: 18, fontWeight: 500, lineHeight: '24px' }}
            >
              {label}
            </Typography>
            {subtitle && (
              <Typography
                variant="caption"
                color="textSecondary"
                noWrap
                component="p"
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
        {form}
      </Dialog>
    )
  return (
    <Popover
      open={anchor !== null}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-label': label,
          sx: { width: 320, maxWidth: 'calc(100vw - 32px)' }
        }
      }}
    >
      {form}
    </Popover>
  )
}

export function EditorActions({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <Box
      className="editorActions"
      sx={theme => ({
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 1,
        // A phone's page keeps them at its foot, outlined and filled, 44 px
        // high, as its design.
        [theme.breakpoints.down('sm')]: {
          position: 'sticky',
          bottom: -24,
          mt: 'auto',
          mx: -3,
          mb: -3,
          px: 3,
          py: 1.5,
          bgcolor: 'background.paper',
          borderTop: 1,
          borderColor: 'divider',
          '& .MuiButton-root': { height: 44, px: 2.25, fontSize: 14 },
          '& .MuiButton-text': {
            border: 1,
            borderColor: 'primary.main',
            borderRadius: 100
          }
        }
      })}
    >
      {children}
    </Box>
  )
}
