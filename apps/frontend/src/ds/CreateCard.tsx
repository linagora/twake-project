import { Box, ButtonBase, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { ICON } from '@/ds/BoardIcon'
import { useContrast } from '@/ds/contrast'
import { CARD } from '@/ds/TileGrid'

export function CreateCard({
  icon,
  title,
  text,
  onClick
}: {
  icon: ReactNode
  title: string
  text: string
  onClick: () => void
}): ReactElement {
  const { high } = useContrast()
  return (
    <Box component="li" sx={{ minWidth: 0, display: 'flex' }}>
      <ButtonBase
        onClick={onClick}
        sx={{
          ...CARD,
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 1.25,
          textAlign: 'left',
          bgcolor: 'background.default',
          // High contrast wants a 3:1 edge, and in both schemes the grey is
          // too close to the page to give one.
          borderColor: high ? 'divider' : 'transparent',
          '&:hover': { borderColor: 'primary.main' }
        }}
      >
        <Box
          sx={{
            ...ICON,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'primary.main',
            bgcolor: 'background.paper'
          }}
        >
          {icon}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            component="span"
            color="textPrimary"
            noWrap
            sx={{ display: 'block', fontWeight: 500 }}
          >
            {title}
          </Typography>
          <Typography
            variant="caption"
            component="span"
            color="textSecondary"
            sx={{
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: 3,
              overflow: 'hidden'
            }}
          >
            {text}
          </Typography>
        </Box>
      </ButtonBase>
    </Box>
  )
}
