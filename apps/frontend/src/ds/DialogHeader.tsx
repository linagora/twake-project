import { CrossMedium, Left } from '@linagora/twake-icons'
import { Box, IconButton, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { Icon } from '@/ds/Icon'
import { usePhoneScreen } from '@/ds/PhoneShell'

/** Title and close on one row, as in the dialogs of Twake Space. */
export function DialogHeader({
  id,
  title,
  close
}: {
  id: string
  title: ReactNode
  /** `back` draws it as a way back, where a full screen phone page goes back. */
  close: { label: string; onClick: () => void; back?: boolean }
}): ReactElement {
  const phone = usePhoneScreen()
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        pl: 3,
        pr: 2,
        pt: 2,
        pb: 1,
        // A phone's full screen dialog closes from its start, as a page goes back.
        '.MuiDialog-paperFullScreen > &, .MuiDialog-paperFullScreen > form > &':
          {
            flexDirection: 'row-reverse',
            height: 56,
            flex: 'none',
            px: 1,
            py: 0,
            borderBottom: 1,
            borderColor: 'divider',
            '& > h2': { ml: 0.5 }
          }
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
        <Icon icon={close.back && phone ? Left : CrossMedium} />
      </IconButton>
    </Box>
  )
}
