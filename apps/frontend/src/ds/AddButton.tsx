import { Plus } from '@linagora/twake-icons'
import { IconButton, Tooltip, type IconButtonProps } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { Icon } from '@/ds/Icon'

/**
 * The small grey "+" beside a title or a value, which never competes with the
 * page's main action: a 16px glyph in a 32px button, which a touch screen
 * widens to 44px.
 */
export function AddButton({
  label,
  ...props
}: Omit<IconButtonProps, 'size' | 'color' | 'children'> & {
  label: string
}): ReactElement {
  return (
    <Tooltip disableInteractive title={label}>
      <IconButton size="small" aria-label={label} {...props}>
        <Icon icon={Plus} size={16} />
      </IconButton>
    </Tooltip>
  )
}
