import { CrossMedium } from '@linagora/twake-icons'
import { Box, IconButton, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { Icon } from '@/ds/Icon'

/** Title and close on one row, as in the dialogs of Twake Space. */
export function DialogHeader({
  id,
  title,
  close
}: {
  id: string
  title: ReactNode
  close: { label: string; onClick: () => void }
}): ReactElement {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        pl: 3,
        pr: 2,
        pt: 2,
        pb: 1
      }}
    >
      <Typography
        id={id}
        variant="h4"
        component="h2"
        sx={{
          flex: '1 1 auto',
          minWidth: 0,
          '&&': { fontSize: 20, lineHeight: '28px', fontWeight: 600 }
        }}
      >
        {title}
      </Typography>
      <IconButton
        aria-label={close.label}
        onClick={close.onClick}
        sx={{ color: 'text.secondary' }}
      >
        <Icon icon={CrossMedium} />
      </IconButton>
    </Box>
  )
}
