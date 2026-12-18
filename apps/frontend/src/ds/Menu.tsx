import {
  Box,
  Menu as MuiMenu,
  Slide,
  type MenuProps,
  type SlideProps
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { useNarrowScreen } from '@/ds/PhoneShell'
import { PHONE_BOTTOM } from '@/ds/Toast'

// The width of the screen, against its bottom edge, clear of the home
// indicator: in reach of the thumb that opened it.
const SHEET = {
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  maxWidth: '100%',
  maxHeight: '80dvh',
  borderRadius: '16px 16px 0 0',
  pb: `calc(${PHONE_BOTTOM} + 8px)`,
  '&::before': {
    content: '""',
    display: 'block',
    width: 32,
    height: 4,
    borderRadius: 100,
    m: '8px auto 4px',
    bgcolor: 'text.disabled'
  },
  '& .MuiList-root': { pt: 0 },
  '& .MuiMenuItem-root': { minHeight: 48, px: 3, gap: 2, fontSize: 15 }
} as const

const POPUP = {
  borderRadius: '12px',
  '& .MuiList-root': { py: 0.75 },
  '& .MuiDivider-root': { my: 0.75 }
} as const

/** A phone sheet's heading: a line above the title, or a tile beside it. */
export function MenuHeading({
  tile,
  above,
  title,
  below,
  footer
}: {
  tile?: ReactNode
  above?: ReactNode
  title: string
  below?: string
  /** Under the whole heading, as a board's progress. */
  footer?: ReactNode
}): ReactElement {
  const heading = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {tile}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {above && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              mb: 0.75,
              fontSize: 13,
              color: 'text.secondary'
            }}
          >
            {above}
          </Box>
        )}
        <Box
          className="u-ellipsis"
          sx={{ fontSize: 16, fontWeight: 500, color: 'text.primary' }}
        >
          {title}
        </Box>
        {below && (
          <Box
            className="u-ellipsis"
            sx={{ fontSize: 12, color: 'text.secondary' }}
          >
            {below}
          </Box>
        )}
      </Box>
    </Box>
  )
  return (
    <>
      {heading}
      {footer && <Box sx={{ mt: 1.5 }}>{footer}</Box>}
    </>
  )
}

function SlideUp(props: SlideProps): ReactElement {
  return <Slide {...props} direction="up" />
}

/**
 * A menu that rises from the bottom of a phone screen, as a bottom sheet,
 * under a `heading` that names what it acts on.
 */
export function Menu({
  slotProps,
  heading,
  anchored = false,
  ...props
}: MenuProps & {
  heading?: ReactNode
  /** Drops from its button on a phone too, as a short pick in a sheet. */
  anchored?: boolean
}): ReactElement {
  const narrow = useNarrowScreen()
  if (!narrow || anchored)
    return (
      <MuiMenu
        sx={{ '& .MuiMenu-paper': POPUP }}
        slotProps={slotProps}
        {...props}
      />
    )
  const paper = typeof slotProps?.paper === 'object' ? slotProps.paper : {}
  const list = typeof slotProps?.list === 'object' ? slotProps.list : {}
  return (
    <MuiMenu
      {...props}
      anchorReference="none"
      slots={{ transition: SlideUp }}
      slotProps={{
        ...slotProps,
        backdrop: { invisible: false },
        paper: { ...paper, sx: SHEET },
        list: {
          ...list,
          subheader: heading && (
            <Box
              component="li"
              role="none"
              sx={{
                listStyle: 'none',
                px: 3,
                pt: 0.5,
                pb: 1.5,
                mb: 0.5,
                borderBottom: 1,
                borderColor: 'divider'
              }}
            >
              {heading}
            </Box>
          )
        }
      }}
    />
  )
}
