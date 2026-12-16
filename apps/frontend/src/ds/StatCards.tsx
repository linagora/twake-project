import { Box, Typography } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

/** The counts above a list, each in a card of its own. */
export function StatCards({
  label,
  stats
}: {
  label: string
  stats: { label: string; value: number; tone?: 'error' | undefined }[]
}): ReactElement {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        listStyle: 'none',
        m: 0,
        mb: { xs: 2, md: 3 },
        p: 0,
        display: 'grid',
        gap: { xs: 1, md: 1.5 },
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))'
      }}
    >
      {stats.map(stat => (
        <Box
          key={stat.label}
          component="li"
          sx={{
            px: { xs: 1.25, md: 2 },
            py: { xs: 1, md: 1.5 },
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            bgcolor: 'background.paper'
          }}
        >
          <Typography
            variant="body2"
            color="textPrimary"
            noWrap
            sx={{
              typography: { xs: 'caption', md: 'body2' },
              '&::first-letter': { textTransform: 'uppercase' }
            }}
          >
            {stat.label}
          </Typography>
          <Typography
            variant="h4"
            component="p"
            color={stat.tone === 'error' ? 'error' : undefined}
            sx={{
              fontVariantNumeric: 'tabular-nums',
              typography: { xs: 'h5', md: 'h4' }
            }}
          >
            {stat.value}
          </Typography>
        </Box>
      ))}
    </Box>
  )
}
