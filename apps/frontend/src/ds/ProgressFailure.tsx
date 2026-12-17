import { Box, Button, Typography } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

export function ProgressFailure({
  message,
  retry,
  onRetry
}: {
  message: string
  retry: string
  onRetry: () => void
}): ReactElement {
  return (
    <Box sx={{ py: 2 }}>
      <Typography role="alert" variant="body2" sx={{ mb: 1 }}>
        {message}
      </Typography>
      <Button variant="secondary" size="small" onClick={onRetry}>
        {retry}
      </Button>
    </Box>
  )
}
