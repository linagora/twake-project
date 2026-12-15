import {
  ActionsBar,
  ActionsMenuItem,
  Box,
  divider,
  ListItemIcon,
  ListItemText,
  makePalette,
  styled,
  useBreakpoints,
  useMediaQuery,
  type ActionComponentProps,
  type ActionObject,
  type Theme
} from '@linagora/twake-mui'
import {
  createContext,
  forwardRef,
  use,
  useLayoutEffect,
  useRef,
  useState,
  type ElementType,
  type ReactElement,
  type ReactNode
} from 'react'
import { createPortal } from 'react-dom'

import { Icon } from '@/ds/Icon'
import { Toast } from '@/ds/Toast'

export const SELECTION_BAR = 'data-selection-bar'

/** Marks what the selection bar replaces on wide screens. */
export const REPLACED_BY_SELECTION = 'data-replaced-by-selection'

// twake-mui's ActionsBar on a phone, docked at the bottom.
const PHONE_BAR_HEIGHT = '4rem'

/** twake-mui's ActionsBar in the page header, with the room under it. */
export const WIDE_BAR_HEIGHT = '3.25rem'

// Below this width, the labels of every action would not fit beside the count
// and the sidebar: the last ones go to a menu.
const ALL_ACTIONS_FROM = 1440

// The bar is dark in both schemes: Delete takes the error colour drawn on dark.
const darkError = makePalette('dark').error
const DANGER_ON_BAR =
  darkError && 'main' in darkError ? darkError.main : 'inherit'

/** A toast shown while the bar is, above it on a phone. */
export const ToastAboveBar = styled(Toast)(({ theme }) => ({
  [theme.breakpoints.down('md')]: {
    bottom: `calc(${PHONE_BAR_HEIGHT} + ${theme.spacing(1)})`
  }
}))

interface Slot {
  element: HTMLElement | null
  setElement: (element: HTMLElement | null) => void
}

const SlotContext = createContext<Slot | null>(null)

/** Lets a page header under it hold the selection bar of its content. */
export function SelectionBarHost({
  children
}: {
  children: ReactNode
}): ReactElement {
  const [element, setElement] = useState<HTMLElement | null>(null)
  return <SlotContext value={{ element, setElement }}>{children}</SlotContext>
}

/** Where the bar shows on wide screens, in place of the toolbar. */
export function SelectionBarSlot(): ReactElement | null {
  const setElement = use(SlotContext)?.setElement
  if (!setElement) return null
  return (
    <Box
      ref={setElement}
      sx={{
        '&:empty': { display: 'none' },
        pb: { md: '0.25rem' }
      }}
    />
  )
}

/** Hides what the bar replaces, on wide screens, while it shows. */
export function hiddenBySelection(theme: Theme) {
  return {
    [theme.breakpoints.up('md')]: {
      [`&:has([${SELECTION_BAR}]) [${REPLACED_BY_SELECTION}]`]: {
        display: 'none'
      }
    }
  }
}

export interface BarAction {
  name: string
  label: string
  icon: ElementType
  /** Gets the element a menu it opens can hang from. */
  onClick: (anchor: HTMLElement) => void
  /** Last, after a separator, in the error colour. */
  danger?: boolean
  /** The role of what its button opens. */
  popup?: 'menu' | 'dialog'
}

// Made once, not per render: a new component type would remount the items.
function menuAction(danger: boolean) {
  return forwardRef<HTMLElement, ActionComponentProps>(function MenuAction(
    { action, ...props },
    ref
  ) {
    return (
      <ActionsMenuItem
        {...props}
        ref={ref}
        {...(danger && {
          sx: {
            color: 'error.main',
            '& .MuiListItemIcon-root': { color: 'inherit' }
          }
        })}
      >
        <ListItemIcon>
          {action.icon !== undefined && <Icon icon={action.icon} />}
        </ListItemIcon>
        <ListItemText primary={action.label} />
      </ActionsMenuItem>
    )
  })
}

const MenuAction = menuAction(false)
const DangerMenuAction = menuAction(true)

/**
 * twake-mui's ActionsBar, as Twake Drive's: in the slot of the page header on
 * wide screens, docked at the bottom on a phone.
 */
export function SelectionBar({
  label,
  count,
  countLabel,
  clearLabel,
  moreLabel,
  disabled,
  actions,
  opened,
  onClear
}: {
  label: string
  count: number
  countLabel: string
  clearLabel: string
  moreLabel: string
  disabled: boolean
  actions: BarAction[]
  /** The name of the action whose popup is open. */
  opened: string | null
  onClear: () => void
}): ReactElement {
  const slot = use(SlotContext)?.element ?? null
  const bar = useRef<HTMLDivElement>(null)
  const moreButton = useRef<HTMLButtonElement>(null)
  const [moreOpen, setMoreOpen] = useState(false)
  const { isMobile } = useBreakpoints()
  const all =
    useMediaQuery((theme: Theme) => theme.breakpoints.up(ALL_ACTIONS_FROM)) &&
    !isMobile

  // twake-mui leaves its icon buttons, clear and more, without a name, and no
  // button says what it opens. On a phone, more is a text button, Others.
  useLayoutEffect(() => {
    const root = bar.current
    if (!root) return
    const more = root.querySelector('.MuiToolbar-root > :last-child')
    for (const button of root.querySelectorAll('button')) {
      const action = actions.find(each => each.label === button.textContent)
      if (action) {
        if (action.popup) {
          button.setAttribute('aria-haspopup', action.popup)
          button.setAttribute('aria-expanded', String(action.name === opened))
        }
        continue
      }
      const isMore = more?.contains(button) ?? false
      if (!button.textContent && !button.hasAttribute('aria-label')) {
        button.setAttribute('aria-label', isMore ? moreLabel : clearLabel)
      }
      if (isMore) {
        moreButton.current = button
        button.setAttribute('aria-haspopup', 'menu')
        button.setAttribute('aria-expanded', String(moreOpen))
      }
    }
  })

  const anchorOf = (target: unknown): HTMLElement => {
    const root = bar.current?.querySelector<HTMLElement>('.MuiAppBar-root')
    // A menu item's element leaves with its menu.
    if (target instanceof HTMLElement && root?.contains(target)) return target
    return root ?? document.body
  }

  const objects: ActionObject[] = actions.flatMap(action => [
    ...(action.danger && !all ? [{ divider: divider() }] : []),
    {
      [action.name]: {
        name: action.name,
        label: action.label,
        icon: action.icon,
        disabled: () => disabled,
        Component: action.danger ? DangerMenuAction : MenuAction,
        action: (_docs, options) => {
          action.onClick(anchorOf(options.currentTarget))
        }
      }
    }
  ])

  const element = (
    <Box
      ref={bar}
      role="toolbar"
      aria-label={label}
      {...{ [SELECTION_BAR]: '' }}
      // twake-mui keeps the more menu's state to itself. The events of its
      // portal still bubble up here: it closes on a click on an action or
      // outside the menu, on a right click, and on Escape or Tab, whose bubbling
      // it stops.
      onClick={event => {
        const target = event.target as Element
        if (moreButton.current?.contains(target)) setMoreOpen(true)
        else if (
          !event.currentTarget.contains(target) &&
          (target.closest('[role="menuitem"]') ||
            !target.closest('[role="menu"]'))
        ) {
          setMoreOpen(false)
        }
      }}
      onContextMenu={event => {
        if (!event.currentTarget.contains(event.target as Node)) {
          setMoreOpen(false)
        }
      }}
      onKeyDownCapture={event => {
        if (
          !event.currentTarget.contains(event.target as Node) &&
          (event.key === 'Escape' || event.key === 'Tab')
        ) {
          setMoreOpen(false)
        }
      }}
      sx={theme => ({
        [theme.breakpoints.up('md')]: {
          '& .MuiAppBar-root': {
            position: 'relative',
            top: 'auto',
            right: 'auto',
            width: '100%',
            borderRadius: '16px',
            // The design keeps it dark in dark mode, not twake-mui's blue.
            ...theme.applyStyles('dark', {
              '--AppBar-background': theme.vars.palette.grey.A400,
              '--AppBar-color': theme.vars.palette.common.white
            })
          },
          // On one row, Delete is last: a separator sets it apart.
          ...(all && {
            '& .MuiToolbar-root > :last-child > .MuiButton-root:last-child': {
              color: DANGER_ON_BAR,
              ml: 1.5,
              '&::before': {
                content: '""',
                position: 'absolute',
                left: theme.spacing(-0.75),
                width: '1px',
                height: 24,
                backgroundColor: 'var(--AppBar-color)',
                opacity: 0.24
              }
            }
          })
        }
      })}
    >
      <ActionsBar
        actions={objects}
        docs={Array.from({ length: count }, (_, index) => ({
          _id: String(index)
        }))}
        autoClose={false}
        {...(all && { maxDesktopActions: objects.length })}
        onClose={onClear}
      />
      <span role="status" className="u-visuallyhidden">
        {countLabel}
      </span>
    </Box>
  )
  return slot ? createPortal(element, slot) : element
}
