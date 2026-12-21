import { Check, Narrow } from '@linagora/twake-icons'
import {
  Box,
  Button,
  Drawer,
  IconButton,
  InputBase,
  MenuItem,
  Select,
  styled,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
  type Theme
} from '@linagora/twake-mui'
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
  type Ref,
  type RefObject,
  type SVGProps
} from 'react'
import { createPortal } from 'react-dom'

import { CRUMB_BAR } from '@/ds/CrumbBar'
import { FIELD_BUTTON } from '@/ds/FieldButton'
import { Icon, type IconProps } from '@/ds/Icon'

function inField(element: Element | null): boolean {
  return element?.matches('input, textarea, [contenteditable]') ?? false
}

// In a field, Escape only leaves it (the field's own handler may already have
// moved the focus); the next Escape closes the panel. Stopping it here keeps a
// sub-task's Escape from closing its parent's panel.
function closeOnEscape(
  event: ReactKeyboardEvent<HTMLElement>,
  onClose: () => void
): void {
  if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
  event.stopPropagation()
  const target = event.target instanceof Element ? event.target : null
  if (!inField(target)) {
    onClose()
    return
  }
  const now = document.activeElement
  if (now === target || now === null || now === document.body)
    event.currentTarget.focus()
}

/**
 * Where a task opens: over the whole window, or under the top bar on a
 * phone. Without it, as in an embed, the task opens in a drawer.
 */
export const PanelHostContext = createContext<HTMLElement | null>(null)

// The drawer does this itself: the panel takes the focus, and gives it back
// on close to where it was, so a parent's Escape works again after its
// sub-task closes.
function useFocusWhileOpen(
  host: HTMLElement | null
): RefObject<HTMLElement | null> {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!host) return
    const opener = document.activeElement
    const panel = ref.current
    panel?.focus()
    return () => {
      // Another task clicked beside a peek has the focus, and opens there.
      const now = document.activeElement
      if (now && now !== document.body && !panel?.contains(now)) return
      // Safari focuses no button on click: the panel under it, if any, then.
      const back =
        opener instanceof HTMLElement && opener !== document.body
          ? opener
          : host.lastElementChild
      if (back instanceof HTMLElement) back.focus()
    }
  }, [host])
  return ref
}

const PeekContext = createContext(false)

/** True in a peek, which sits beside the page it was opened from. */
export function useInPeek(): boolean {
  return useContext(PeekContext)
}

// The panel's own width decides, not the window's: a drawer stays narrow on
// a wide screen.
const WIDE = '@container (min-width: 960px)'
// Wide enough for a column of labels beside the values.
const ROWS = '@container (min-width: 360px)'
const ASIDE_WIDTH = 'clamp(280px, 100% / 3, 440px)'
// 800px of text between the gutters.
const READING_WIDTH = 848

const PEEK_WIDTH = 'clamp(480px, 36vw, 560px)'

const CONTROLS =
  'button, a, input, textarea, select, label, [role="button"], [contenteditable]'

/**
 * The page beside a peek, and a phone's top bar, stay in use: unsaved
 * changes stop a click there, and the task asks before it goes.
 * Otherwise, a click beside a peek closes it, unless it hits a control (a
 * task there opens in its place), and so does Escape anywhere out of a field.
 * Only the top one of a sub-task's stack listens.
 */
function usePageBesidePanel(
  host: HTMLElement | null,
  beside: boolean,
  panel: RefObject<HTMLElement | null>,
  onClose: () => void,
  unsaved: () => boolean
): void {
  useEffect(() => {
    const page = host?.closest<HTMLElement>('[data-app-frame]')
    if (!host || !page) return
    const inPanel = (target: EventTarget | null) =>
      target instanceof Node && host.contains(target)
    const top = () =>
      panel.current !== null &&
      panel.current === panel.current.parentElement?.lastElementChild
    // Captured, so that it comes before the page's own handlers.
    const click = (event: MouseEvent) => {
      if (inPanel(event.target) || !top()) return
      if (unsaved()) {
        event.stopPropagation()
        event.preventDefault()
        onClose()
      } else if (
        beside &&
        !(event.target instanceof Element && event.target.closest(CONTROLS))
      ) {
        onClose()
      }
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || inPanel(event.target) || !top()) return
      if (!inField(document.activeElement)) onClose()
    }
    page.addEventListener('click', click, true)
    // The document, not the page: with the focus on the body or the sidebar,
    // the key never passes through the page.
    if (beside) document.addEventListener('keydown', key)
    return () => {
      page.removeEventListener('click', click, true)
      document.removeEventListener('keydown', key)
    }
  }, [host, beside, panel, onClose, unsaved])
}

// twake-icons has the arrows that narrow, not the ones that widen.
function Widen(props: SVGProps<SVGSVGElement>): ReactElement {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" {...props}>
      <path
        d="M10 1.9h4.1V6m0-4.1L9.6 6.4M6 14.1H1.9V10m0 4.1 4.5-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const InPanelContext = createContext(false)

/**
 * An open task: the content (two thirds) under its header, and a bar of
 * properties (one third) from the top. In a narrow panel, the properties sit
 * between the title and the rest of the content.
 *
 * In the frame, it opens in a peek over the right of the window, from top to
 * bottom, beside the page, which stays in use, or expanded over the whole
 * window, as a page of its own. On a phone, both take the window under the
 * top bar.
 */
export function SidePanel(props: Parameters<typeof Panel>[0]): ReactElement {
  const nested = useContext(InPanelContext)
  const [placed, setPlaced] = useState(!nested)
  // Opened from a link, a sub-task's panel mounts with its parent's and would
  // portal in first, under it. Waiting one commit puts it on top, focused.
  useLayoutEffect(() => {
    // eslint-disable-next-line react-compiler/set-state-in-effect -- the second render is the point
    setPlaced(true)
  }, [])
  return <InPanelContext value>{placed && <Panel {...props} />}</InPanelContext>
}

function Panel({
  label,
  onClose,
  unsaved,
  expanded,
  onExpand,
  expandLabel,
  peekLabel,
  header,
  lead,
  aside,
  children
}: {
  label: string
  onClose: () => void
  /** Whether closing would lose an edit, and so has to ask first. */
  unsaved: () => boolean
  expanded: boolean
  onExpand: (expanded: boolean) => void
  expandLabel: string
  peekLabel: string
  header: ReactNode
  /** The title, and what must be read before it. */
  lead: ReactNode
  aside: ReactNode
  children: ReactNode
}): ReactElement {
  const host = useContext(PanelHostContext)
  const focused = useFocusWhileOpen(host)
  const theme = useTheme()
  const phone = useMediaQuery(theme.breakpoints.down('md'))
  const peek = host !== null && !expanded
  usePageBesidePanel(host, peek && !phone, focused, onClose, unsaved)
  const gutter = { minWidth: 0, px: { xs: 2, sm: 3 } }
  const column = { display: 'flex', flexDirection: 'column', gap: 3 }
  // A full page reads in a centred column, as a document.
  const centred = { maxWidth: READING_WIDTH, mx: 'auto' }
  // One reading order for both layouts: a wide panel takes the properties
  // out of the flow into a column of their own, from the top.
  const body = (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        containerType: 'inline-size'
      }}
    >
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          // A sheet over the page scrolls without a bar of its own.
          ...(peek && { scrollbarWidth: 'none' }),
          [WIDE]: { overflowY: 'hidden' }
        }}
      >
        {/* Pinned, so Close stays in reach while a narrow panel scrolls. */}
        <Box
          sx={{
            ...CRUMB_BAR,
            minHeight: { xs: 52, sm: 56 },
            px: 1.5,
            borderBottom: 1,
            borderColor: 'divider',
            position: 'sticky',
            top: 0,
            zIndex: 2,
            bgcolor: 'background.paper',
            // Short of room, the breadcrumb is cut first, then the labels of
            // the actions, so that Close never leaves the header.
            '& > .MuiBreadcrumbs-root': { flexShrink: 1e6 },
            '& > .MuiButton-root': {
              minWidth: 0,
              overflow: 'hidden',
              whiteSpace: 'nowrap'
            },
            // High contrast wraps the actions onto a second line instead
            'html[data-contrast="high"] &': { flexWrap: 'wrap', py: 1 }
          }}
        >
          {host && (
            <Tooltip title={expanded ? peekLabel : expandLabel}>
              <IconButton
                size="small"
                aria-label={expanded ? peekLabel : expandLabel}
                onClick={() => {
                  onExpand(!expanded)
                }}
                sx={{ display: { xs: 'none', md: 'inline-flex' }, ml: -0.5 }}
              >
                <Icon icon={expanded ? Narrow : Widen} />
              </IconButton>
            </Tooltip>
          )}
          {header}
        </Box>
        {/* Wide, the header spans the page and the properties start under it. */}
        <Box
          sx={{
            [WIDE]: {
              position: 'relative',
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column'
            }
          }}
        >
          <Box
            sx={{
              [WIDE]: {
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                mr: ASIDE_WIDTH
              }
            }}
          >
            <Box
              sx={{
                ...gutter,
                ...column,
                // A phone's title sits close to its header and its
                // properties, as its design.
                pt: { xs: 1, sm: 2 },
                [WIDE]: { ...centred, pt: 5 }
              }}
            >
              {lead}
            </Box>
            <Box
              component="aside"
              sx={{
                ...gutter,
                ...column,
                pt: { xs: 0, sm: 2 },
                pb: { xs: 1, sm: 2 },
                // As thin and light as the header's line: widths only, since
                // a `border` shorthand in a query resets the colour.
                borderStyle: 'solid',
                borderColor: 'divider',
                borderWidth: '0 0 1px',
                [WIDE]: {
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  bottom: 0,
                  width: ASIDE_WIDTH,
                  overflowY: 'auto',
                  p: 4,
                  borderWidth: '0 0 0 1px'
                }
              }}
            >
              {aside}
            </Box>
            <Box
              sx={{
                ...gutter,
                ...column,
                py: 2,
                [WIDE]: { ...centred, pt: 1 }
              }}
            >
              {children}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  )

  if (!host) {
    return (
      <Drawer
        open
        anchor="right"
        onClose={onClose}
        slotProps={{
          paper: {
            onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
              closeOnEscape(event, onClose)
            },
            role: 'dialog',
            'aria-label': label,
            'aria-modal': true,
            sx: {
              width: { xs: '100%', sm: 600 },
              display: 'flex',
              flexDirection: 'column'
            }
          }
        }}
      >
        {body}
      </Drawer>
    )
  }
  return createPortal(
    <Box
      ref={focused}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={event => {
        closeOnEscape(event, onClose)
      }}
      sx={{
        position: 'absolute',
        inset: 0,
        ...(peek && {
          left: { md: 'auto' },
          width: { md: PEEK_WIDTH },
          boxShadow: {
            md: '-12px 0 32px rgb(0 0 0 / 0.2), -1px 0 0 rgb(0 0 0 / 0.08)'
          }
        }),
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        outline: 'none'
      }}
    >
      <PeekContext value={peek && !phone}>{body}</PeekContext>
    </Box>,
    host
  )
}

/**
 * A toggle of the panel's header, tinted green while `done`. A phone shows
 * its `short` label, which leaves the breadcrumb beside it room to be read.
 */
export function DoneToggle({
  done,
  disabled,
  onClick,
  short,
  children
}: {
  done: boolean
  disabled: boolean
  onClick: () => void
  short: string
  children: string
}): ReactElement {
  return (
    <Button
      variant="text"
      size="small"
      aria-pressed={done}
      aria-label={children}
      startIcon={<Icon icon={Check} size={14} />}
      disabled={disabled}
      onClick={onClick}
      sx={theme => ({
        px: 1.25,
        flexShrink: 0,
        color: done
          ? theme.vars.palette.success.main
          : theme.vars.palette.text.primary,
        bgcolor: done
          ? theme.alpha(theme.vars.palette.success.main, 0.12)
          : theme.vars.palette.action.hover,
        '&:hover': {
          bgcolor: done
            ? theme.alpha(theme.vars.palette.success.main, 0.2)
            : theme.vars.palette.action.selected
        },
        // A phone's header outlines it, as the design.
        [theme.breakpoints.down('md')]: {
          height: 32,
          borderRadius: 100,
          border: `1px solid ${theme.vars.palette.divider}`,
          ...(!done && { bgcolor: 'transparent' })
        }
      })}
    >
      <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
        {children}
      </Box>
      <Box component="span" sx={{ display: { md: 'none' } }}>
        {short}
      </Box>
    </Button>
  )
}

export function Grow(): ReactElement {
  return <Box sx={{ flex: 1 }} />
}

export function Chips({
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
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.5,
        '& > li': { display: 'inline-flex', alignItems: 'center' }
      }}
    >
      {children}
    </Box>
  )
}

export function Inline({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      {children}
    </Box>
  )
}

/** A select that reads as a property's text value until hovered. */
export const propertySelectSx = (theme: Theme) => ({
  ...theme.typography.body2,
  ml: -1,
  '& .MuiSelect-select': { py: 0.75, pl: 1, minHeight: 'auto' },
  '&, &.Mui-disabled': {
    bgcolor: 'transparent',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' }
  },
  '&:hover:not(.Mui-disabled)': { bgcolor: 'action.hover' },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: 'transparent'
  }
})

export function PropertySelect({
  labelId,
  value,
  options,
  onChange,
  disabled,
  inputRef,
  field = false
}: {
  labelId: string
  value: string
  options: { value: string; label: ReactNode }[]
  onChange: (value: string) => void
  disabled?: boolean
  inputRef?: Ref<{ focus: () => void }>
  /** In the task panel, the whole field opens the menu, with no arrow. */
  field?: boolean
}): ReactElement {
  return (
    <Select
      size="small"
      disabled={disabled}
      inputRef={inputRef}
      value={value}
      displayEmpty
      labelId={labelId}
      onChange={event => {
        onChange(event.target.value)
      }}
      sx={theme => ({
        ...propertySelectSx(theme),
        ...(field && { flex: 1, '& .MuiSelect-icon': { display: 'none' } }),
        ...(value === '' && { color: 'text.secondary' })
      })}
    >
      {options.map(option => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </Select>
  )
}

// 20 px medium, as on the designs; set on the field itself, which twake-mui
// gives a size of its own.
const TITLE_FONT = { fontSize: 20, fontWeight: 500, lineHeight: '28px' }

export const TitleText = styled(Typography)(TITLE_FONT) as typeof Typography

// Tabs as wide as their names, over a line, as on the designs.
export const ActivityTabs = styled(Tabs)(({ theme }) => ({
  minHeight: 40,
  borderBottom: `1px solid ${theme.vars.palette.divider}`,
  '& .MuiTab-root': {
    minWidth: 'auto',
    minHeight: 40,
    height: 40,
    padding: theme.spacing(0, 2),
    fontSize: 14,
    fontWeight: 500
  }
}))

// A dialog's tabs are 48 px, a 16 px inset from its edges, as on the designs.
export const DialogTabs = styled(ActivityTabs)(({ theme }) => ({
  minHeight: 48,
  paddingInline: theme.spacing(2),
  '& .MuiTab-root': { minHeight: 48, height: 48 }
}))

/** A thin bar of the share of sub-tasks done. */
export function ProgressLine({
  done,
  total,
  label
}: {
  done: number
  total: number
  label: string
}): ReactElement {
  return (
    <Box
      component="span"
      role="img"
      aria-label={label}
      sx={theme => ({
        // A phone counts the items in the section's title alone, as its design.
        display: { xs: 'none', sm: 'block' },
        height: 4,
        mb: 0.75,
        borderRadius: 100,
        bgcolor: theme.vars.palette.action.selected,
        backgroundImage: `linear-gradient(${theme.vars.palette.primary.main}, ${theme.vars.palette.primary.main})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${String((100 * done) / Math.max(total, 1))}% 100%`
      })}
    />
  )
}

export const TitleInput = styled(InputBase)(({ theme }) => ({
  ...TITLE_FONT,
  width: '100%',
  borderRadius: theme.shape.borderRadius,
  '& textarea, & input': { ...TITLE_FONT, padding: theme.spacing(0.5, 1) },
  [theme.breakpoints.down('sm')]: {
    '& textarea, & input': { lineHeight: '26px' }
  },
  marginLeft: theme.spacing(-1),
  '&:hover': { backgroundColor: theme.vars.palette.action.hover },
  '&.Mui-focused': {
    backgroundColor: 'transparent',
    boxShadow: `inset 0 0 0 2px ${theme.vars.palette.primary.main}`
  },
  '&.Mui-error': {
    boxShadow: `inset 0 0 0 2px ${theme.vars.palette.error.main}`
  }
}))

/**
 * A title as plain text, as in a dialog that opens focused on it: a line
 * under it, not a frame, says where the focus is.
 */
export const PlainTitleInput = styled(TitleInput)(({ theme }) => ({
  marginLeft: 0,
  minHeight: 44,
  fontSize: theme.typography.pxToRem(18),
  '& textarea, & input': {
    fontSize: theme.typography.pxToRem(18),
    lineHeight: '24px',
    padding: theme.spacing(1.25, 1)
  },
  '&:hover': { backgroundColor: 'transparent' },
  '&.Mui-focused:not(.Mui-error)': {
    borderRadius: 0,
    boxShadow: `inset 0 -2px 0 ${theme.vars.palette.primary.main}`
  }
}))

/** A title in an outlined field under its label, as a phone's new task. */
export const FramedTitleInput = styled(InputBase)(({ theme }) => ({
  width: '100%',
  height: 48,
  borderRadius: 8,
  boxShadow: `inset 0 0 0 1px ${theme.alpha(theme.vars.palette.text.primary, 0.28)}`,
  '& input': {
    padding: theme.spacing(0, 1.75),
    fontSize: theme.typography.pxToRem(16)
  },
  '&.Mui-focused': {
    boxShadow: `inset 0 0 0 2px ${theme.vars.palette.primary.main}`
  },
  '&.Mui-error': {
    boxShadow: `inset 0 0 0 2px ${theme.vars.palette.error.main}`
  }
}))

/** The label above a `FramedTitleInput`. */
export const FramedTitleLabel = styled('label')(({ theme }) => ({
  display: 'block',
  marginBottom: 6,
  ...theme.typography.caption,
  color: theme.vars.palette.text.secondary
}))

/** A property's text value, which wraps a long name rather than widen the row. */
export const PropertyText = styled(Typography)({
  minWidth: 0,
  overflowWrap: 'anywhere'
})

export function Properties({
  children,
  ownWidth = false
}: {
  children: ReactNode
  /**
   * Lines the fields up by the width the list itself is given, as in a
   * dialog, rather than by the side panel's.
   */
  ownWidth?: boolean
}): ReactElement {
  const list = (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))',
        columnGap: 2,
        rowGap: 1,
        [ROWS]: {
          gridTemplateColumns: '136px 1fr',
          columnGap: { xs: 1, md: 0 },
          rowGap: 0,
          alignItems: 'center'
        }
      }}
    >
      {children}
    </Box>
  )
  // A dialog's rows are 40 px, as its designs; the side panel's stay 36 px.
  return ownWidth ? (
    <Box
      sx={{
        containerType: 'inline-size',
        [ROWS]: { '& dt, & dd': { minHeight: { md: 40 } } }
      }}
    >
      {list}
    </Box>
  ) : (
    list
  )
}

export function Property({
  id,
  icon,
  label,
  children
}: {
  id?: string
  icon: ReactNode
  label: string
  children: ReactNode
}): ReactElement {
  // A phone stacks each label over its value; a wider panel lines the labels
  // up in a column of their own.
  return (
    <Box sx={{ minWidth: 0, [ROWS]: { display: 'contents' } }}>
      <Box
        component="dt"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: 'text.primary',
          '& svg': { width: 16, height: 16, flexShrink: 0 },
          // A finger's touch target on a phone.
          [ROWS]: { minHeight: { xs: 44, md: 36 } }
        }}
      >
        {icon}
        <Typography
          id={id}
          variant="caption"
          color="inherit"
          noWrap
          sx={theme => ({
            fontWeight: 500,
            [ROWS]: { ...theme.typography.body2, fontWeight: 500 }
          })}
        >
          {label}
        </Typography>
      </Box>
      <Box
        component="dd"
        sx={{
          m: 0,
          minWidth: 0,
          position: 'relative',
          // Keeps the z-indexes below inside the field, under the sticky header.
          isolation: 'isolate',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '6px',
          minHeight: 36,
          // The value's own controls stay above a `FieldButton`, which covers it.
          [`& a, & button:not(.${FIELD_BUTTON}), & .MuiInputBase-root`]: {
            position: 'relative',
            zIndex: 2
          }
        }}
      >
        {children}
      </Box>
    </Box>
  )
}

export function Feed({
  label,
  timeline = false,
  children
}: {
  label: string
  /** On a phone, the avatars joined by a line, as the history's design. */
  timeline?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={theme => ({
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        ...(timeline && {
          [theme.breakpoints.down('sm')]: {
            gap: 0,
            py: 0.5,
            '& > li': { position: 'relative', py: 1 },
            '& > li:not(:last-of-type)::after': {
              content: '""',
              position: 'absolute',
              left: 15,
              top: 44,
              bottom: -4,
              width: 2,
              bgcolor: 'divider'
            },
            '& .MuiAvatar-root': { width: 32, height: 32, fontSize: 12 },
            '& .MuiTypography-body2': { pt: '6px' }
          }
        })
      })}
    >
      {children}
    </Box>
  )
}

export function FeedItem({
  avatar,
  label,
  actions,
  highlighted = false,
  children
}: {
  avatar: ReactNode
  label?: string
  /** Shown at the item's end while it is hovered or focused. */
  actions?: ReactNode
  /** The item a link points at: tinted, and scrolled to once it is. */
  highlighted?: boolean
  children: ReactNode
}): ReactElement {
  const item = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (highlighted) item.current?.scrollIntoView({ block: 'center' })
  }, [highlighted])
  return (
    <Box
      component="li"
      ref={item}
      aria-label={label}
      aria-current={highlighted || undefined}
      sx={theme => ({
        display: 'flex',
        gap: 1.5,
        alignItems: 'flex-start',
        ...(highlighted && {
          mx: -1,
          px: 1,
          py: 0.5,
          borderRadius: 2,
          bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.08)
        }),
        '& .feed-actions': { opacity: 0 },
        '&:hover .feed-actions, &:focus-within .feed-actions': {
          opacity: 1
        },
        // Nothing hovers on a touch screen.
        '@media (hover: none)': { '& .feed-actions': { opacity: 1 } }
      })}
    >
      <Box sx={{ pt: 0.25 }}>{avatar}</Box>
      <Box sx={{ minWidth: 0, flex: 1, '& p': { my: 0.5 } }}>{children}</Box>
      {actions && (
        <Box
          className="feed-actions"
          sx={theme => ({
            flex: 'none',
            display: 'flex',
            mt: -0.5,
            transition: theme.transitions.create('opacity')
          })}
        >
          {actions}
        </Box>
      )}
    </Box>
  )
}

/** An icon button among a feed item's actions, sized as its reaction button. */
export function FeedAction({
  label,
  icon,
  onClick
}: {
  label: string
  icon: IconProps['icon']
  onClick: () => void
}): ReactElement {
  return (
    <Tooltip title={label}>
      <IconButton
        size="small"
        aria-label={label}
        onClick={onClick}
        sx={{ width: 32, height: 32, color: 'text.secondary' }}
      >
        <Icon icon={icon} size={16} />
      </IconButton>
    </Tooltip>
  )
}

export function PanelSection({
  title,
  action,
  children
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}): ReactElement {
  return (
    <Box component="section" aria-label={title}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 1,
          mb: 1
        }}
      >
        <Typography variant="subtitle1" component="h3" sx={{ flex: 1 }}>
          {title}
        </Typography>
        {action}
      </Box>
      {children}
    </Box>
  )
}
