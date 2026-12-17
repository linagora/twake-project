import { Dots } from '@linagora/twake-icons'
import {
  ListItemIcon,
  ListItemText,
  MenuItem,
  type MenuItemProps
} from '@linagora/twake-mui'
import type { ElementType, ReactElement } from 'react'

import { Icon } from '@/ds/Icon'

export function IconMenuItem({
  icon,
  danger,
  children,
  ...props
}: MenuItemProps & {
  icon?: ElementType | undefined
  /** A delete, or an action that undoes the person's own access: in the error tone. */
  danger?: boolean
}): ReactElement {
  return (
    <MenuItem
      {...props}
      sx={{
        gap: '14px',
        ...(danger && { color: 'error.main', '& svg': { color: 'error.main' } })
      }}
    >
      {/* twake-mui gives ListItemIcon no min width, so an item without an
          icon keeps a hidden one to stay aligned with its neighbours. */}
      <ListItemIcon sx={icon ? undefined : { visibility: 'hidden' }}>
        <Icon icon={icon ?? Dots} size={18} />
      </ListItemIcon>
      <ListItemText>{children}</ListItemText>
    </MenuItem>
  )
}
