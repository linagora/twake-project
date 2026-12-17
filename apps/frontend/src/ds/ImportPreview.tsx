import { Box, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

export function FieldGrid({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        columnGap: 1.5,
        rowGap: 2.5
      }}
    >
      {children}
    </Box>
  )
}

export function PreviewList({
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
        p: 0,
        m: 0,
        listStyle: 'none',
        border: 1,
        borderColor: 'divider',
        borderRadius: '8px'
      }}
    >
      {children}
    </Box>
  )
}

/** A task as it will be created, on one row. */
export function PreviewItem({
  title,
  meta
}: {
  title: string
  meta: string
}): ReactElement {
  return (
    <Box
      component="li"
      sx={{
        px: '14px',
        py: '10px',
        '& + &': { borderTop: 1, borderColor: 'divider' }
      }}
    >
      <Typography variant="body2" noWrap>
        {title}
      </Typography>
      {meta !== '' && (
        <Typography
          variant="caption"
          color="textSecondary"
          component="p"
          noWrap
        >
          {meta}
        </Typography>
      )}
    </Box>
  )
}
