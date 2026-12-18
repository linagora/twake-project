import {
  Box,
  Button,
  ButtonBase,
  styled,
  ToggleButtonGroup,
  Typography,
  type ButtonProps,
  type Theme
} from '@linagora/twake-mui'
import { Bottom } from '@linagora/twake-icons'
import type { ComponentProps, ReactElement, ReactNode } from 'react'

import { Icon } from '@/ds/Icon'

/** A phone's view picker: the view's icon and name, opening a menu. */
export function ViewMenuButton({
  icon,
  label,
  open,
  onOpen,
  children
}: {
  icon: ReactNode
  /** What it picks, such as Layout. */
  label: string
  open: boolean
  onOpen: (anchor: HTMLElement) => void
  children: string
}): ReactElement {
  return (
    <ButtonBase
      aria-label={`${label}: ${children}`}
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={event => {
        onOpen(event.currentTarget)
      }}
      sx={{
        height: 36,
        px: 1.25,
        gap: 1,
        borderRadius: 2,
        bgcolor: 'background.default',
        color: 'text.primary',
        typography: 'body2'
      }}
    >
      {icon}
      {children}
      <Box component="span" sx={{ display: 'flex', color: 'text.secondary' }}>
        <Icon icon={Bottom} size={10} />
      </Box>
    </ButtonBase>
  )
}

// The toggle shown told by a line and a weight, not by its ground alone
const markedInHighContrast = (theme: Theme) => ({
  'html[data-contrast="high"] && .MuiToggleButton-root.Mui-selected': {
    color: theme.vars.palette.primary.main,
    boxShadow: `inset 0 0 0 2px ${theme.vars.palette.primary.main}`,
    fontWeight: 600
  }
})

// Same height as the buttons it sits next to. The selected button is grey
// like the current entry of the sidebar, where twake-mui greys the others.
export const HeaderToggleGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  '& .MuiToggleButton-root': {
    height: 40,
    padding: theme.spacing(0, 1),
    textTransform: 'none',
    [theme.breakpoints.up('sm')]: { padding: theme.spacing(0, 1.5) }
  },
  '& .MuiToggleButton-root:not(.Mui-selected)': {
    backgroundColor: 'transparent',
    '&:hover': { backgroundColor: theme.vars.palette.action.hover }
  },
  '& .MuiToggleButton-root.Mui-selected': {
    color: theme.vars.palette.primary.main,
    backgroundColor: theme.vars.palette.action.selected,
    '&:hover': { backgroundColor: theme.vars.palette.action.focus }
  },
  ...markedInHighContrast(theme)
}))

// Icons alone, as the list and grid switch of Twake Drive: the one shown on
// a grey ground, the others paler. twake-mui does the reverse, greying the
// others and colouring the icon shown, hence the doubled class.
// A segmented track, the current view raised on it, as on the designs.
export const ViewToggleGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  gap: 4,
  padding: 4,
  borderRadius: 100,
  backgroundColor: theme.vars.palette.background.default,
  ...theme.applyStyles('dark', { backgroundColor: 'rgba(255,255,255,.072)' }),
  '&& .MuiToggleButton-root': {
    height: 32,
    minWidth: 40,
    margin: 0,
    padding: '0 14px',
    border: 0,
    borderRadius: 100,
    fontSize: 13,
    fontWeight: 500,
    textTransform: 'none',
    color: theme.vars.palette.text.primary,
    // An icon alone. Not :only-child: a click adds a ripple span beside it.
    '&:has(> svg):not(:has(> :not(svg, .MuiTouchRipple-root)))': {
      padding: 0
    },
    backgroundColor: 'transparent',
    '& svg': { color: 'inherit', width: 18, height: 18 },
    '&:hover': { backgroundColor: theme.vars.palette.action.hover }
  },
  '&& .MuiToggleButton-root.Mui-selected': {
    color: theme.vars.palette.primary.main,
    backgroundColor: theme.vars.palette.background.paper,
    boxShadow: '0 1px 4px rgba(28,27,31,.16)',
    '&:hover': { backgroundColor: theme.vars.palette.background.paper }
  },
  ...markedInHighContrast(theme)
}))

// Phones show the icon alone; the button keeps its label for screen readers.
export function ToggleLabel({
  always = false,
  children
}: {
  /** Also on a phone, where a switch spans the page. */
  always?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="span"
      aria-hidden
      sx={{ ml: 1, display: always ? 'inline' : { xs: 'none', sm: 'inline' } }}
    >
      {children}
    </Box>
  )
}

const iconAloneOnPhone = (theme: Theme) => ({
  [theme.breakpoints.down('sm')]: {
    minWidth: 40,
    px: 1.25,
    '& .MuiButton-startIcon': { m: 0 }
  }
})

/** Its start icon alone on a phone; its label stays in its `aria-label`. */
export function PhoneIconButton({
  children,
  sx,
  ...props
}: Omit<ButtonProps, 'children' | 'variant' | 'sx'> & {
  children: string
  sx?: Extract<ButtonProps['sx'], (theme: Theme) => unknown> | undefined
}): ReactElement {
  return (
    <Button
      variant="secondary"
      aria-label={children}
      {...props}
      sx={[iconAloneOnPhone, sx ?? false]}
    >
      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
        {children}
      </Box>
    </Button>
  )
}

export const PageTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 500,
  [theme.breakpoints.down('sm')]: {
    '&.MuiTypography-h3': {
      fontSize: 22,
      fontWeight: 600,
      lineHeight: '25.7px'
    }
  }
})) as typeof Typography

// A short title keeps its actions beside it on a phone, where 16rem would
// leave them no room.
export const TITLE_FLEX = { xs: '1 1 auto', sm: '1 1 16rem' }

export const HEADER_ACTIONS = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 1,
  ml: 'auto',
  '&:has(> [data-fill])': { flex: '1 1 100%' }
} as const

// The phone design's choice of a few spans: equal parts on a grey track
// across the page, the one chosen raised on the paper.
const SegmentedGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  flex: '1 1 100%',
  gap: 2,
  padding: 2,
  borderRadius: 10,
  backgroundColor: theme.vars.palette.action.hover,
  ...theme.applyStyles('dark', { backgroundColor: 'rgba(255,255,255,.072)' }),
  '&& .MuiToggleButton-root': {
    flex: 1,
    height: 32,
    margin: 0,
    border: 0,
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 400,
    textTransform: 'none',
    color: theme.vars.palette.text.secondary,
    backgroundColor: 'transparent'
  },
  '&& .MuiToggleButton-root.Mui-selected': {
    color: theme.vars.palette.text.primary,
    backgroundColor: theme.vars.palette.background.paper,
    boxShadow: '0 1px 3px rgba(28,27,31,.12)'
  },
  ...markedInHighContrast(theme)
}))

// The phone design's filters: grey chips, the one chosen tinted blue.
export const ChipToggleGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  gap: theme.spacing(1),
  '&& .MuiToggleButton-root': {
    height: 32,
    margin: 0,
    padding: theme.spacing(0, 1.5),
    border: 0,
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 400,
    textTransform: 'none',
    color: theme.vars.palette.text.primary,
    backgroundColor: theme.vars.palette.action.hover,
    ...theme.applyStyles('dark', {
      backgroundColor: 'rgba(255,255,255,.072)'
    })
  },
  '&& .MuiToggleButton-root.Mui-selected': {
    color: theme.vars.palette.primary.main,
    backgroundColor: theme.alpha(theme.vars.palette.primary.main, 0.12),
    ...theme.applyStyles('dark', {
      backgroundColor: theme.alpha(theme.vars.palette.primary.main, 0.16)
    })
  },
  ...markedInHighContrast(theme),
  // After the high contrast mark, which would paint the label in the fill.
  [theme.breakpoints.down('sm')]: phoneChips(theme, '.MuiToggleButton-root')
}))

// The TwakeProject phone frames: outlined chips, the chosen one filled.
export function phoneChips(
  theme: Theme,
  chip: string
): Record<string, Record<string, string | number>> {
  return {
    [`&& ${chip}`]: {
      height: 32,
      padding: theme.spacing(0, 1.5),
      border: `1px solid ${theme.alpha(theme.vars.palette.text.primary, 0.16)}`,
      fontSize: 12,
      fontWeight: 500,
      letterSpacing: 0.5,
      color: theme.vars.palette.text.primary,
      backgroundColor: 'transparent'
    },
    [`&& ${chip}.Mui-selected, && ${chip}[aria-pressed="true"], html[data-contrast="high"] && ${chip}.Mui-selected`]:
      {
        borderColor: theme.vars.palette.primary.main,
        color: theme.vars.palette.primary.contrastText,
        backgroundColor: theme.vars.palette.primary.main
      }
  }
}

/** A phone's page actions on their own row, the first at its start. */
export function SpreadActions({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <Box
      data-fill
      sx={{
        flex: '1 1 100%',
        display: 'flex',
        justifyContent: 'space-between',
        gap: 1,
        '&:empty': { display: 'none' }
      }}
    >
      {children}
    </Box>
  )
}

export function SegmentedToggleGroup(
  props: ComponentProps<typeof ToggleButtonGroup>
): ReactElement {
  return <SegmentedGroup data-fill {...props} />
}

/** A phone's switch between a page's tabs, under its title: pills. */
export function PhoneTabs(
  props: ComponentProps<typeof ToggleButtonGroup>
): ReactElement {
  return (
    <SegmentedGroup
      {...props}
      sx={{
        flex: 'none',
        display: 'grid',
        gridAutoColumns: 'minmax(0, 1fr)',
        gridAutoFlow: 'column',
        gap: 0.5,
        p: 0.5,
        mt: 1.5,
        mb: 2,
        borderRadius: '100px',
        '&& .MuiToggleButton-root': {
          height: 36,
          borderRadius: '100px',
          fontSize: 14,
          fontWeight: 500
        }
      }}
    />
  )
}

export const StackButton = styled(ButtonBase)(({ theme }) => ({
  borderRadius: theme.shape.borderRadius,
  '&:focus-visible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2
  }
}))
