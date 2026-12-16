import { Plus } from '@linagora/twake-icons'
import { IconButton, Tooltip, type IconButtonProps } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { Icon } from '@/ds/Icon'

/**
 * The small grey "+" beside a title or a value, which never competes with the
 * page's main action: a 16px glyph in a 32px button, which a touch screen
 * widens to 44px. Dense in a sidebar row, as the "+" of its Create button.
 */
export function AddButton({
  label,
  dense = false,
  ...props
}: Omit<IconButtonProps, 'size' | 'color' | 'children'> & {
  label: string
  dense?: boolean
}): ReactElement {
  return (
    <Tooltip disableInteractive title={label}>
      <IconButton
        size={dense ? 'xsmall' : 'small'}
        aria-label={label}
        {...props}
      >
        <Icon icon={Plus} size={dense ? 12 : 16} />
      </IconButton>
    </Tooltip>
  )
}
