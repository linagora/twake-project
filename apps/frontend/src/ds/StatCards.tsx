import { Box } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

/**
 * The counts above a list, each in a tile of its own: outlined on a phone,
 * filled grey with its icon on a wider screen, as on the designs.
 */
export function StatCards({
  label,
  stats
}: {
  label: string
  stats: {
    label: string
    value: number
    icon?: ReactNode
    tone?: 'error' | undefined
  }[]
}): ReactElement {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        listStyle: 'none',
        m: 0,
        mb: { xs: 2, md: 2.5 },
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
          sx={theme => ({
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '2px',
            boxSizing: 'border-box',
            px: 1.5,
            py: 1.25,
            border: 1,
            borderColor: 'divider',
            borderRadius: 3,
            [theme.breakpoints.up('md')]: {
              height: 76,
              px: 2,
              py: 1.75,
              border: 0,
              bgcolor: 'action.hover'
            }
          })}
        >
          <Box
            component="span"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              minWidth: 0,
              fontSize: { xs: 12, md: 13 },
              color: 'text.secondary',
              whiteSpace: 'nowrap',
              '& svg': {
                display: { xs: 'none', md: 'block' },
                width: 14,
                height: 14,
                flexShrink: 0
              },
              '& > span': {
                display: 'inline-block',
                minWidth: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              },
              '& > span::first-letter': { textTransform: 'uppercase' }
            }}
          >
            {stat.icon}
            <span>{stat.label}</span>
          </Box>
          <Box
            component="p"
            sx={{
              m: 0,
              fontSize: { xs: 22, md: 24 },
              lineHeight: '28px',
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
              color: stat.tone === 'error' ? 'error.main' : 'text.primary'
            }}
          >
            {stat.value}
          </Box>
        </Box>
      ))}
    </Box>
  )
}
