import { Star, StarOutline } from '@linagora/twake-icons'
import { Box } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { Icon } from '@/ds/Icon'

// Twake Mail's star yellow, as bright in dark mode as in light.
const STARRED = '#FFCA28'

export function StarIcon({ starred }: { starred: boolean }): ReactElement {
  return (
    <Box
      component="span"
      sx={{ display: 'flex', color: starred ? STARRED : 'inherit' }}
    >
      <Icon icon={starred ? Star : StarOutline} size={16} />
    </Box>
  )
}
