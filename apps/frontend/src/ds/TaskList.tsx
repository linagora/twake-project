import { CheckCircle } from '@linagora/twake-icons'
import { Box, ButtonBase, styled, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { toned } from '@/ds/Columns'
import { useContrast } from '@/ds/contrast'
import { Icon } from '@/ds/Icon'

/** A task's status before its title: a check once done, else a ring. */
export function TaskStatusIcon({ done }: { done: boolean }): ReactElement {
  return done ? (
    <Icon icon={CheckCircle} size={16} />
  ) : (
    <Box
      component="span"
      sx={{
        width: 14,
        height: 14,
        m: '1px',
        borderRadius: '50%',
        border: 1.5,
        borderColor: 'text.secondary'
      }}
    />
  )
}

/** A row's title that opens it in place, where a link would leave the page. */
export const RowButton = styled(ButtonBase)(({ theme }) => ({
  // Inline, so the row's title still ends in an ellipsis
  display: 'inline',
  font: 'inherit',
  color: 'inherit',
  textAlign: 'start',
  maxWidth: '100%',
  '&:hover': { textDecoration: 'underline' },
  '&:focus-visible': {
    outline: `2px solid ${theme.vars.palette.primary.main}`,
    outlineOffset: 2
  }
}))

export function TaskGroup({
  label,
  count,
  tone = 'default',
  heading = 'h2',
  bare = false,
  children
}: {
  label: string
  count: number
  tone?: 'default' | 'error' | undefined
  heading?: 'h2' | 'h3'
  /** Its own list in `children`, rather than rows in a bordered one. */
  bare?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box component="section" aria-label={label} sx={{ mb: bare ? 2 : 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, height: 44 }}>
        <Typography
          component={heading}
          sx={{
            m: 0,
            fontSize: 16,
            fontWeight: 500,
            color: tone === 'error' ? 'error.main' : 'text.primary'
          }}
        >
          {label}
        </Typography>
        <Box
          component="span"
          sx={theme => ({
            display: 'inline-grid',
            placeItems: 'center',
            minWidth: 20,
            height: 20,
            px: 0.75,
            boxSizing: 'border-box',
            borderRadius: 10,
            fontSize: 12,
            fontWeight: 500,
            color: 'text.primary',
            bgcolor: 'rgba(29,29,31,.08)',
            ...theme.applyStyles('dark', {
              bgcolor: 'rgba(255,255,255,.16)'
            })
          })}
        >
          {count}
        </Box>
      </Box>
      {bare ? (
        children
      ) : (
        <Box
          component="ul"
          sx={{
            listStyle: 'none',
            m: 0,
            p: 0,
            border: 1,
            borderColor: 'divider',
            borderRadius: '12px',
            overflow: 'hidden'
          }}
        >
          {children}
        </Box>
      )}
    </Box>
  )
}

export function TaskRow({
  label,
  title,
  context,
  excerpt,
  facts,
  check,
  icon,
  leading,
  trailing
}: {
  label: string
  title: ReactNode
  context: string
  excerpt?: ReactNode
  facts?: ReactNode
  check?: ReactNode
  /** A bare 16 px icon before the title, such as a task's. */
  icon?: ReactNode
  leading?: ReactNode
  trailing?: ReactNode
}): ReactElement {
  const { high } = useContrast()
  return (
    <Box
      component="li"
      aria-label={label}
      sx={theme => ({
        position: 'relative',
        display: 'flex',
        alignItems: { xs: 'flex-start', md: 'center' },
        gap: check ? 1 : 2,
        minHeight: 56,
        pl: check ? 1 : 2,
        pr: 2,
        py: { xs: 1.75, md: 1 },
        bgcolor: 'background.paper',
        '& + &': { borderTop: 1, borderColor: 'divider' },
        '&:hover, &:focus-within': { bgcolor: 'action.hover' },
        '& a': { color: 'text.primary', textDecoration: 'none' },
        '& a::after': { content: '""', position: 'absolute', inset: 0 },
        '& button, & [title]': { position: 'relative', zIndex: 1 },
        '& a:focus-visible': { outline: 'none' },
        // A board card's phone design writes an ordinary date bare, a list's
        // on a grey chip.
        '& .MetaChip-plainDate': {
          ...toned(theme, 'plain', high),
          [theme.breakpoints.down('sm')]: { color: 'text.secondary' }
        }
      })}
    >
      {check && (
        <Box sx={{ position: 'relative', zIndex: 1, flexShrink: 0 }}>
          {check}
        </Box>
      )}
      {icon && (
        <Box
          aria-hidden
          sx={{ display: 'flex', flexShrink: 0, color: 'text.secondary' }}
        >
          {icon}
        </Box>
      )}
      {leading && (
        <Box
          aria-hidden
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 32,
            height: 32,
            flexShrink: 0,
            borderRadius: '50%',
            color: 'text.secondary',
            bgcolor: 'action.hover'
          }}
        >
          {leading}
        </Box>
      )}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: 2,
          rowGap: 0.5
        }}
      >
        <Box
          sx={theme => ({
            flex: '1 1 14rem',
            minWidth: 0,
            // The phone design lets the title and the excerpt wrap, the title
            // 15 px and never underlined.
            [theme.breakpoints.down('sm')]: {
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
              '& .TaskRow-title, & .TaskRow-excerpt': {
                whiteSpace: 'normal'
              },
              '& .TaskRow-title': { fontSize: 15, lineHeight: '21px' },
              '& .TaskRow-title .MuiLink-root': {
                fontSize: 'inherit',
                textDecoration: 'none'
              },
              '& .TaskRow-excerpt': { fontSize: 13 }
            }
          })}
        >
          <Typography className="TaskRow-title" variant="body1" noWrap>
            {title}
          </Typography>
          {excerpt && (
            <Typography
              className="TaskRow-excerpt"
              variant="body2"
              color="textSecondary"
              noWrap
            >
              {excerpt}
            </Typography>
          )}
          <Typography
            variant="caption"
            component="p"
            color="textSecondary"
            noWrap
          >
            {context}
          </Typography>
        </Box>
        {facts && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1,
              minWidth: 0
            }}
          >
            {facts}
          </Box>
        )}
      </Box>
      {trailing}
    </Box>
  )
}
