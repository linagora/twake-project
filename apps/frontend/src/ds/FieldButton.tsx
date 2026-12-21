import { Box, ButtonBase, Link, styled } from '@linagora/twake-mui'
import type { MouseEvent, ReactElement } from 'react'

export const FIELD_BUTTON = 'field-button'

/** A block a `FieldButton` covers, its links staying above it. */
export const FieldArea = styled(Box)({
  position: 'relative',
  isolation: 'isolate',
  minHeight: 32,
  display: 'flex',
  alignItems: 'center',
  [`& a, & button:not(.${FIELD_BUTTON})`]: { position: 'relative', zIndex: 2 },
  [`& > :not(.${FIELD_BUTTON})`]: { flex: 1, minWidth: 0 }
})

/** A shortcut in a property's value, shown while the field is hovered. */
export const FieldShortcut = styled(Link)({
  opacity: 0,
  'dd:hover &, &:focus-visible': { opacity: 1 },
  '@media (hover: none)': { opacity: 1 }
}) as typeof Link

/**
 * Covers a property's whole value, so a click anywhere on it opens its editor
 * under the field.
 */
export function FieldButton({
  label,
  onClick,
  popup = 'menu',
  expanded
}: {
  label: string
  onClick: (event: MouseEvent<HTMLElement>) => void
  popup?: 'menu' | 'dialog'
  expanded?: boolean
}): ReactElement {
  return (
    <ButtonBase
      className={FIELD_BUTTON}
      aria-label={label}
      aria-haspopup={popup}
      aria-expanded={expanded}
      onClick={onClick}
      sx={theme => ({
        position: 'absolute',
        zIndex: 1,
        inset: '2px 0 2px -8px',
        borderRadius: 1,
        '&:hover': { bgcolor: 'action.hover' },
        '&.Mui-focusVisible': {
          outline: `2px solid ${theme.vars.palette.primary.main}`
        }
      })}
    />
  )
}
