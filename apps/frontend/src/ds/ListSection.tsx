import { Bottom, Right } from '@linagora/twake-icons'
import { Box, ButtonBase, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode, Ref } from 'react'

import { Icon } from '@/ds/Icon'

export function ListSection({
  label,
  count,
  expanded,
  onToggle,
  footer,
  ref,
  highlighted = false,
  children
}: {
  label: string
  count: number | string
  expanded: boolean
  onToggle: () => void
  footer?: ReactNode
  ref?: Ref<HTMLElement>
  /** A task dragged over it would land in it. */
  highlighted?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="section"
      aria-label={label}
      ref={ref}
      sx={theme => ({
        mb: 2,
        borderRadius: 1,
        transition: 'background-color 120ms',
        ...(highlighted && {
          bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.08)
        })
      })}
    >
      <Typography
        component="h2"
        sx={{
          display: 'flex',
          alignItems: 'center',
          minHeight: { xs: 44, sm: 56 },
          // A phone's section runs from edge to edge, as its rows.
          mx: { xs: -2, sm: 0 },
          px: { xs: 2, sm: 0 },
          ...(expanded && { borderBottom: 1, borderColor: 'divider' })
        }}
      >
        <ButtonBase
          aria-expanded={expanded}
          onClick={onToggle}
          sx={{
            gap: { xs: 1, sm: 0.75 },
            px: { xs: 0, sm: 1 },
            py: 0.5,
            borderRadius: 1,
            font: 'inherit',
            fontSize: { xs: 15, sm: 16 },
            fontWeight: 500,
            '&:hover': { bgcolor: 'action.hover' }
          }}
        >
          <Box
            component="span"
            sx={{
              display: 'flex',
              justifyContent: 'center',
              color: 'text.secondary',
              width: { xs: 24, sm: 'auto' }
            }}
          >
            <Icon icon={expanded ? Bottom : Right} size={12} />
          </Box>
          {label}{' '}
          <Box
            component="span"
            sx={{
              display: 'grid',
              placeItems: 'center',
              minWidth: { xs: 20, sm: 16 },
              height: { xs: 20, sm: 16 },
              px: { xs: 0.75, sm: 0.5 },
              boxSizing: 'border-box',
              borderRadius: 999,
              bgcolor: 'action.selected',
              fontSize: { xs: 12, sm: 11 },
              fontWeight: 400
            }}
          >
            {count}
          </Box>
        </ButtonBase>
      </Typography>
      {expanded && (
        <>
          <Box component="ul" aria-label={label} sx={{ m: 0, p: 0 }}>
            {children}
          </Box>
          {footer}
        </>
      )}
    </Box>
  )
}
