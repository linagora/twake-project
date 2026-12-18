import { Burger, Left, Magnifier } from '@linagora/twake-icons'
import {
  Box,
  createTheme,
  Drawer,
  Fab,
  IconButton,
  styled,
  ThemeProvider,
  Typography,
  useMediaQuery,
  useTheme,
  type Theme
} from '@linagora/twake-mui'
import { createContext, use, type ReactElement, type ReactNode } from 'react'

import { Icon } from '@/ds/Icon'
import { SELECTION_BAR } from '@/ds/SelectionBar'
import { PHONE_BOTTOM } from '@/ds/Toast'

// Below lg, the width the sidebar becomes a menu drawer under, as Twake Space.
export function useNarrowScreen(): boolean {
  return useMediaQuery(useTheme().breakpoints.down('lg'), { noSsr: true })
}

export function usePhoneScreen(): boolean {
  return useMediaQuery(useTheme().breakpoints.down('sm'), { noSsr: true })
}

// twake-mui turns its sidebar and nav items into a bottom bar below lg. In the
// menu drawer they keep their wide screen look: lg starts at 0 there.
function wideScreen(theme: Theme): Theme {
  return {
    ...theme,
    breakpoints: createTheme({
      breakpoints: { values: { ...theme.breakpoints.values, lg: 0 } }
    }).breakpoints
  }
}

export interface MenuControl {
  label: string
  open: boolean
  setOpen: (open: boolean) => void
}

export const MenuContext = createContext<MenuControl | null>(null)

export function MenuButton(): ReactElement | null {
  const menu = use(MenuContext)
  const narrow = useNarrowScreen()
  if (!menu || !narrow) return null
  return (
    <IconButton
      aria-label={menu.label}
      aria-haspopup="dialog"
      aria-expanded={menu.open}
      onClick={() => {
        menu.setOpen(true)
      }}
      // twake-mui pads an icon button by 16 px, which would crush the icon.
      sx={{
        flex: 'none',
        width: 40,
        height: 40,
        p: 0,
        color: 'text.primary',
        bgcolor: 'action.hover'
      }}
    >
      <Icon icon={Burger} size={16} />
    </IconButton>
  )
}

/** Below lg, the top bar's search: an icon that opens the search page. */
export function PhoneSearchButton({
  label,
  onClick
}: {
  label: string
  onClick: () => void
}): ReactElement {
  return (
    <IconButton
      aria-label={label}
      onClick={onClick}
      sx={{ color: 'text.secondary', ml: 'auto' }}
    >
      <Icon icon={Magnifier} size={16} />
    </IconButton>
  )
}

/** Below lg, the search in place of the top bar: back, then the field. */
export function PhoneSearchHeader({
  backLabel,
  onBack,
  children
}: {
  backLabel: string
  onBack: () => void
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        flex: '0 0 auto',
        height: 56,
        pl: 0.5,
        pr: 1.5,
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider'
      }}
    >
      <IconButton
        aria-label={backLabel}
        onClick={onBack}
        sx={{ width: 44, height: 44, color: 'text.primary' }}
      >
        <Icon icon={Left} size={16} color="currentColor" />
      </IconButton>
      {children}
    </Box>
  )
}

// At the breadcrumb's margins, so the page lines up under its title.
export const PageMain = styled('main')(({ theme }) => ({
  padding: theme.spacing(1, 3, 4),
  [theme.breakpoints.down('sm')]: { paddingInline: theme.spacing(2) }
}))

// Where the menu drawer starts, in place of the sidebar's main action.
export function DrawerTitle({
  title,
  action
}: {
  title: string
  action: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        pt: 2,
        pl: 2.5,
        pr: 1
      }}
    >
      <Typography
        variant="h4"
        component="h2"
        sx={{ fontSize: 24, fontWeight: 600, lineHeight: '32px' }}
      >
        {title}
      </Typography>
      {/* The phone design draws its last action, the +, in the primary color. */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          '& > .MuiIconButton-root:last-child': { color: 'primary.main' }
        }}
      >
        {action}
      </Box>
    </Box>
  )
}

export function MenuDrawer({
  menu,
  children
}: {
  menu: MenuControl
  children: ReactNode
}): ReactElement {
  return (
    <Drawer
      anchor="left"
      open={menu.open}
      onClose={() => {
        menu.setOpen(false)
      }}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-label': menu.label,
          'aria-modal': true,
          sx: {
            width: 332,
            maxWidth: 'calc(100% - 56px)',
            pb: PHONE_BOTTOM,
            borderRadius: '0 16px 16px 0',
            bgcolor: 'background.default',
            // The phone design: 44px rows a thumb hits, the page's entry in
            // the text color on its grey, and a count at the row's end.
            '& :is(a, button) > [role="presentation"]': {
              position: 'relative',
              minHeight: 44,
              pl: 1.5,
              '& > .MuiListItemIcon-root': { mr: '14px' },
              '& > :not(.MuiListItemIcon-root) > span': { fontSize: 15 }
            },
            // Outranks twake-mui's, which paints the item and its spans.
            '&&& a .active, &&& a .active *': { color: 'text.primary' },
            '& a .MuiBadge-root': { position: 'static' },
            '&&& a .MuiBadge-badge': {
              top: '50%',
              right: 12,
              transform: 'translateY(-50%)',
              minWidth: 20,
              height: 20,
              px: 0.75,
              borderRadius: 100,
              fontSize: 12
            }
          }
        }
      }}
    >
      <ThemeProvider theme={wideScreen}>{children}</ThemeProvider>
    </Drawer>
  )
}

/**
 * The page's main action below lg, as Twake Space's. In the stacking order of
 * the page, so that an open task covers it; the selection bar takes its place.
 */
export function PhoneFab({
  label,
  text,
  onClick,
  children
}: {
  label: string
  /** Shown beside the icon; `label` stays the accessible name. */
  text: string
  onClick: () => void
  children: ReactNode
}): ReactElement {
  return (
    <Fab
      color="primary"
      variant="extended"
      aria-label={label}
      onClick={onClick}
      sx={theme => ({
        position: 'absolute',
        zIndex: 'auto',
        right: 16,
        bottom: `calc(${PHONE_BOTTOM} + 20px)`,
        height: 48,
        gap: 1,
        pl: 2,
        pr: 2.5,
        borderRadius: '16px',
        fontSize: 14,
        fontWeight: 500,
        textTransform: 'none',
        ...theme.applyStyles('dark', {
          bgcolor: '#3F5269',
          color: 'primary.main',
          '&:hover': { bgcolor: '#4A6079' }
        }),
        [theme.breakpoints.down('md')]: {
          [`#content:has([${SELECTION_BAR}]) &`]: { display: 'none' }
        }
      })}
    >
      {children}
      {text}
    </Fab>
  )
}
