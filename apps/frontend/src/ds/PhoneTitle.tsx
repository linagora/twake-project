import {
  Box,
  IconButton,
  Typography,
  type IconButtonProps
} from '@linagora/twake-mui'
import type { ElementType, ReactElement, ReactNode } from 'react'

import { CutTooltip } from '@/ds/CutTooltip'

/** A phone title's way back: a round grey button, as in the other apps. */
export function PhoneBackButton<C extends ElementType>(
  props: IconButtonProps<C, { component: C }>
): ReactElement {
  return (
    <IconButton
      {...props}
      sx={theme => ({
        flex: 'none',
        width: 36,
        height: 36,
        p: 0,
        color: 'text.primary',
        bgcolor: 'background.default',
        ...theme.applyStyles('dark', { bgcolor: 'rgba(255,255,255,.072)' })
      })}
    />
  )
}

/**
 * A phone page's title: back, an icon, the name over a smaller line. It is the
 * page's breadcrumb, as the wider screens show one.
 */
export function PhoneTitle({
  label,
  back,
  icon,
  title,
  overline,
  subtitle,
  heading
}: {
  /** The breadcrumb's. */
  label: string
  back: ReactNode
  icon: ReactNode
  title: ReactNode
  /** Above the title: the page it belongs to, as a board for its bin. */
  overline?: string | undefined
  subtitle?: string | undefined
  /** Off while the title is a field, whose label a heading would take. */
  heading: boolean
}): ReactElement {
  return (
    <Box
      // Without a way back, as in an embed, it is a title and no breadcrumb.
      component={back ? 'nav' : 'div'}
      aria-label={back ? label : undefined}
      sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}
    >
      {back && <Box sx={{ display: 'flex', mr: 0.875 }}>{back}</Box>}
      {icon}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {overline && (
          <Typography
            variant="caption"
            component="p"
            color="textSecondary"
            noWrap
          >
            {overline}
          </Typography>
        )}
        {heading ? (
          <CutTooltip>
            <Typography
              variant="subtitle1"
              component="h1"
              aria-current="page"
              noWrap
              sx={{
                fontWeight: 500,
                fontSize: 14,
                lineHeight: '18px',
                letterSpacing: '0.25px'
              }}
            >
              {title}
            </Typography>
          </CutTooltip>
        ) : (
          title
        )}
        {subtitle && (
          <Typography
            variant="caption"
            component="p"
            color="textSecondary"
            noWrap
            sx={{ fontWeight: 500, letterSpacing: '0.5px' }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
  )
}
