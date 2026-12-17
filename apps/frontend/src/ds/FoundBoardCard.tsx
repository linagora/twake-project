import { Box } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

export function FoundBoardGrid({
  label,
  children
}: {
  label: string
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: 1.5,
        m: 0,
        mb: 2,
        p: 0,
        listStyle: 'none'
      }}
    >
      {children}
    </Box>
  )
}

/** A board that search found; `title` is a link stretched over the card. */
export function FoundBoardCard({
  label,
  icon,
  title,
  subtitle,
  open,
  late
}: {
  label: string
  icon: ReactNode
  title: ReactNode
  subtitle: string
  open: string
  late?: string | undefined
}): ReactElement {
  return (
    <Box
      component="li"
      aria-label={label}
      sx={{
        position: 'relative',
        height: 96,
        boxSizing: 'border-box',
        p: '12px 12px 12px 16px',
        borderRadius: '12px',
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        '&:hover': { borderColor: 'primary.main' },
        '&:has(a:focus-visible)': {
          outline: 2,
          outlineColor: 'primary.main',
          outlineOffset: 2
        },
        '& a': {
          color: 'text.primary',
          textDecoration: 'none',
          outline: 0,
          '&::after': { content: '""', position: 'absolute', inset: 0 }
        }
      }}
    >
      <Box
        sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}
      >
        {icon}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box
            sx={{
              fontSize: 14,
              lineHeight: '20px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {title}
          </Box>
          <Box
            sx={{
              fontSize: 12,
              lineHeight: '16px',
              color: 'text.secondary',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {subtitle}
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          fontSize: 13,
          color: 'text.secondary',
          whiteSpace: 'nowrap'
        }}
      >
        <Box
          component="span"
          sx={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {open}
        </Box>
        {late && (
          <Box
            component="span"
            sx={theme => ({
              height: 20,
              px: 1,
              borderRadius: 10,
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: 12,
              color: 'error.main',
              bgcolor: theme.alpha(theme.vars.palette.error.main, 0.08),
              ...theme.applyStyles('dark', {
                bgcolor: theme.alpha(theme.vars.palette.error.main, 0.16)
              })
            })}
          >
            {late}
          </Box>
        )}
      </Box>
    </Box>
  )
}
