import { Cross } from '@linagora/twake-icons'
import { DialogTitle, IconButton, Tooltip } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { Icon } from '@/ds/Icon'

// twake-mui's close pattern: the button sits beside the DialogTitle, not in
// it, since the dialog is named after the title's content.
export function ClosableTitle({
  id,
  title,
  closeLabel,
  onClose
}: {
  id?: string
  title: string
  closeLabel: string
  onClose: () => void
}): ReactElement {
  return (
    <>
      <Tooltip disableInteractive title={closeLabel}>
        <IconButton
          aria-label={closeLabel}
          onClick={onClose}
          sx={{
            position: 'absolute',
            // Centred on the title's 28 px line, 16 px from the top.
            top: 6,
            right: 8
          }}
        >
          <Icon icon={Cross} />
        </IconButton>
      </Tooltip>
      <DialogTitle
        id={id}
        className="dialogTitleWithClose u-ellipsis"
        sx={{
          '&&': {
            p: '16px 56px 8px 24px',
            fontSize: 20,
            lineHeight: '28px',
            fontWeight: 600
          }
        }}
      >
        {title}
      </DialogTitle>
    </>
  )
}
