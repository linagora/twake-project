import { ButtonBase, Link, styled } from '@linagora/twake-mui'
import type { MouseEvent, ReactElement } from 'react'

export const FIELD_BUTTON = 'field-button'

/** A shortcut in a property's value, shown while the field is hovered. */
export const FieldShortcut = styled(Link)({
  opacity: 0,
  'dd:hover &, &:focus-visible': { opacity: 1 },
  '@media (hover: none)': { opacity: 1 }
}) as typeof Link

/**
 * Covers a property's whole value, so a click anywhere on it opens its editor
 * under the field. The value's own controls, as a chip's remove, stay above it.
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
