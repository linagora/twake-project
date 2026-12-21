import {
  Box,
  ButtonBase,
  IconButton,
  useMediaQuery,
  useTheme
} from '@linagora/twake-mui'
import { Right } from '@linagora/twake-icons'
import { useEffect, useState, type ReactElement, type ReactNode } from 'react'

import { EditIcon } from '@/ds/EditIcon'
import { Icon } from '@/ds/Icon'

const DOCK_HEIGHT = 70

/** A round send, grey until there is something to send, then blue. */
export function SendButton({
  label,
  disabled,
  onSend,
  size
}: {
  label: string
  disabled: boolean
  onSend: () => void
  size: number
}): ReactElement {
  return (
    <IconButton
      aria-label={label}
      disabled={disabled}
      onClick={onSend}
      sx={{
        flex: 'none',
        width: size,
        height: size,
        p: 0,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        '&:hover': { bgcolor: 'primary.dark' },
        '&.Mui-disabled': {
          bgcolor: 'action.disabledBackground',
          color: 'action.disabled'
        }
      }}
    >
      <Icon icon={Right} size={size > 32 ? 16 : 14} />
    </IconButton>
  )
}

/** True where the composer docks, and writes as a chat. */
export function useDocked(): boolean {
  return useMediaQuery(useTheme().breakpoints.down('md'), { noSsr: true })
}

/**
 * A phone's comment box, docked at the bottom of the screen as the design: one
 * line until tapped, then the editor between the writer and a round send, as a
 * chat's. Wider screens keep the editor where it is.
 */
export function DockedComposer({
  label,
  placeholder,
  open,
  onOpen,
  avatar,
  send,
  children
}: {
  /** What the editor writes, such as Comment. */
  label: string
  placeholder: string
  open: boolean
  onOpen: () => void
  avatar: ReactNode
  send: { label: string; disabled: boolean; onSend: () => void }
  children: ReactNode
}): ReactElement {
  const phone = useDocked()
  const [dock, setDock] = useState<HTMLElement | null>(null)
  const [height, setHeight] = useState(DOCK_HEIGHT)
  useEffect(() => {
    if (!dock || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      setHeight(dock.offsetHeight)
    })
    observer.observe(dock)
    return () => {
      observer.disconnect()
    }
  }, [dock])
  // Wider, the writer's avatar beside a quiet editor, as the designs.
  if (!phone) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
        <Box sx={{ flex: 'none', display: 'flex', pt: 0.75 }}>{avatar}</Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
      </Box>
    )
  }
  return (
    <>
      {/* Keeps the end of the page clear of the dock, open or not. */}
      <Box aria-hidden sx={{ height }} />
      <Box
        ref={setDock}
        sx={{
          position: 'fixed',
          insetInline: 0,
          bottom: 0,
          zIndex: 2,
          maxHeight: '60dvh',
          overflowY: 'auto',
          px: 2,
          pt: 1.25,
          pb: 2,
          bgcolor: 'background.paper',
          borderTop: 1,
          borderColor: 'divider'
        }}
      >
        {open ? (
          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
            <Box
              sx={{
                flex: 'none',
                display: 'flex',
                height: 44,
                alignItems: 'center'
              }}
            >
              {avatar}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
            <SendButton {...send} size={44} />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              aria-label={label}
              onClick={onOpen}
              sx={{
                width: 44,
                height: 44,
                color: 'text.primary',
                bgcolor: 'background.default'
              }}
            >
              <Icon icon={EditIcon} size={16} />
            </IconButton>
            <ButtonBase
              onClick={onOpen}
              sx={theme => ({
                flex: 1,
                minWidth: 0,
                height: 44,
                alignItems: 'stretch',
                overflow: 'hidden',
                borderRadius: 100,
                border: `1px solid ${theme.alpha(theme.vars.palette.text.primary, 0.28)}`,
                color: 'text.secondary',
                typography: 'body2'
              })}
            >
              <Box
                component="span"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  pl: 2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {placeholder}
              </Box>
              {/* The send button the open editor offers, shown resting, as
                  the design. */}
              <Box
                component="span"
                aria-hidden
                sx={theme => ({
                  width: 52,
                  flex: 'none',
                  display: 'grid',
                  placeItems: 'center',
                  borderLeft: `1px solid ${theme.alpha(theme.vars.palette.text.primary, 0.28)}`,
                  bgcolor: 'action.hover'
                })}
              >
                <Icon icon={Right} size={12} />
              </Box>
            </ButtonBase>
          </Box>
        )}
      </Box>
    </>
  )
}
