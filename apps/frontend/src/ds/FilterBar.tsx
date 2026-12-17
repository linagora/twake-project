import {
  Bottom,
  Check,
  CrossSmall,
  Filter,
  Magnifier
} from '@linagora/twake-icons'
import {
  Box,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  TextField,
  Tooltip,
  type Theme
} from '@linagora/twake-mui'
import {
  Children,
  createContext,
  use,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref
} from 'react'

import { Icon } from '@/ds/Icon'
import { Menu } from '@/ds/Menu'

const tinted = (theme: Theme) => ({
  bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.08)
})

// In a panel, the field and the criteria are 44 px high, as a form's fields.
const PanelContext = createContext(false)

const TALL = {
  height: 44,
  borderRadius: '8px',
  fontSize: 14,
  bgcolor: 'background.paper'
} as const

/**
 * An icon, beside the view switch, tinted while the filter bar is open or a
 * filter narrows the page, with the number of criteria in use beside it;
 * `children` names it.
 */
export function FilterButton({
  count,
  expanded,
  shortcut,
  disabled,
  onClick,
  children
}: {
  count: number
  expanded: boolean
  shortcut?: string | undefined
  disabled?: boolean
  onClick: () => void
  children: string
}): ReactElement {
  const active = count > 0
  const button = (
    <IconButton
      size="small"
      aria-label={children}
      aria-expanded={expanded}
      aria-keyshortcuts={shortcut}
      disabled={disabled}
      onClick={onClick}
      sx={theme => ({
        minWidth: 32,
        height: 32,
        gap: 0.5,
        px: active ? 1 : 0,
        borderRadius: '16px',
        color:
          active || expanded
            ? theme.vars.palette.primary.main
            : theme.vars.palette.text.secondary,
        ...((active || expanded) && tinted(theme))
      })}
    >
      <Icon icon={Filter} size={16} />
      {active && (
        <Box
          component="span"
          aria-hidden
          sx={{ fontSize: 13, fontWeight: 500, lineHeight: 1 }}
        >
          {count}
        </Box>
      )}
    </IconButton>
  )
  return (
    <Tooltip disableInteractive title={children}>
      {/* A disabled button has no events: the span takes them. */}
      {disabled ? (
        <Box component="span" sx={{ display: 'inline-flex' }}>
          {button}
        </Box>
      ) : (
        button
      )}
    </Tooltip>
  )
}

/** Escape inside it, though not in one of its menus, calls `onEscape`. */
export function FilterBar({
  label,
  onEscape,
  children,
  actions,
  role = 'search',
  panel = false
}: {
  label: string
  onEscape: () => void
  children: ReactNode
  actions?: ReactNode
  /** A group narrows results a search already found. */
  role?: 'search' | 'group'
  /** On a tinted panel, its field and criteria 44 px high. */
  panel?: boolean
}): ReactElement {
  // On a phone, a panel's criteria scroll in one row under its field.
  const [field, ...criteria] = Children.toArray(children)
  return (
    <PanelContext value={panel}>
      <Box
        role={role}
        aria-label={label}
        onKeyDown={event => {
          // A menu is portalled: its Escape bubbles here from outside the bar.
          if (
            event.key === 'Escape' &&
            event.currentTarget.contains(event.target as Node)
          )
            onEscape()
        }}
        sx={theme => ({
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
          mb: 2,
          ...(panel && {
            p: 1.5,
            borderRadius: '12px',
            bgcolor: 'background.default',
            ...theme.applyStyles('dark', { bgcolor: 'rgba(255,255,255,.072)' }),
            [theme.breakpoints.down('sm')]: {
              mx: -2,
              px: 2,
              pt: 0.5,
              pb: 1,
              gap: '10px',
              borderRadius: 0,
              bgcolor: 'transparent',
              borderBottom: 1,
              borderColor: 'divider',
              ...theme.applyStyles('dark', { bgcolor: 'transparent' })
            }
          })
        })}
      >
        {panel ? (
          <>
            {field}
            <Box
              sx={theme => ({
                display: 'contents',
                [theme.breakpoints.down('sm')]: {
                  display: 'flex',
                  flex: '1 1 100%',
                  gap: 1,
                  overflowX: 'auto',
                  mx: -2,
                  px: 2,
                  scrollbarWidth: 'none',
                  '& .MuiChip-root': {
                    flex: 'none',
                    height: 32,
                    borderRadius: '100px'
                  }
                }
              })}
            >
              {criteria}
            </Box>
          </>
        ) : (
          children
        )}
        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>{actions}</Box>
      </Box>
    </PanelContext>
  )
}

export function FilterField({
  label,
  value,
  onChange,
  inputRef
}: {
  label: string
  value: string
  onChange: (value: string) => void
  inputRef?: Ref<HTMLInputElement> | undefined
}): ReactElement {
  const tall = use(PanelContext)
  return (
    <TextField
      size="small"
      placeholder={label}
      value={value}
      inputRef={inputRef}
      onChange={event => {
        onChange(event.target.value)
      }}
      // The height of the chips beside it.
      sx={{
        flex: { xs: '1 1 100%', sm: tall ? '0 1 320px' : '0 1 16rem' },
        '& .MuiInputBase-root': tall ? TALL : { height: 32 }
      }}
      slotProps={{
        htmlInput: { 'aria-label': label },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Icon icon={Magnifier} size={16} />
            </InputAdornment>
          )
        }
      }}
    />
  )
}

export interface FilterOption<T> {
  value: T
  name: string
  start?: ReactNode
  /** Shown in the menu instead of the name. */
  item?: ReactNode
}

/**
 * A criterion: its chip reads `shown` once something is picked, and opens a
 * menu that stays open to pick several values, or closes on the one value of a
 * `single` criterion.
 */
export function FilterChip<T extends string | number>({
  name,
  shown,
  removeLabel,
  options,
  value,
  onChange,
  single = false,
  icon
}: {
  name: string
  shown: string
  removeLabel: string
  options: FilterOption<T>[]
  value: T[]
  onChange: (value: T[]) => void
  single?: boolean
  /** Before the name, in a panel. */
  icon?: ComponentProps<typeof Icon>['icon'] | undefined
}): ReactElement {
  const tall = use(PanelContext)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const active = value.length > 0
  const toggle = (each: T) => {
    if (single) {
      setAnchor(null)
      onChange(value.includes(each) ? [] : [each])
      return
    }
    const known = options.map(option => option.value)
    // In the options' order, so that the result does not depend on the clicks.
    // A value with no option, as a link's former member, stays picked.
    onChange([
      ...known.filter(option =>
        option === each ? !value.includes(each) : value.includes(option)
      ),
      ...value.filter(option => !known.includes(option))
    ])
  }
  return (
    <>
      <Chip
        variant="outlined"
        color={active ? 'primary' : 'default'}
        label={
          active ? (
            shown
          ) : (
            <Box
              component="span"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: tall ? 1 : 0.5
              }}
            >
              {tall && icon && (
                <Box
                  component="span"
                  sx={{ display: 'flex', color: 'text.secondary' }}
                >
                  <Icon icon={icon} size={16} />
                </Box>
              )}
              {name}
              <Icon icon={Bottom} size={12} />
            </Box>
          )
        }
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={event => {
          setAnchor(event.currentTarget)
        }}
        {...(active && {
          onDelete: () => {
            onChange([])
          },
          deleteIcon: (
            <Icon
              icon={CrossSmall}
              aria-hidden={false}
              aria-label={removeLabel}
            />
          )
        })}
        sx={theme => ({
          maxWidth: '20rem',
          ...(tall && { ...TALL, px: 0.5 }),
          ...(active && tinted(theme))
        })}
      />
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => {
          setAnchor(null)
        }}
        slotProps={{ list: { 'aria-label': name } }}
      >
        {options.map(option => (
          <MenuItem
            key={option.value}
            role={single ? 'menuitemradio' : 'menuitemcheckbox'}
            aria-checked={value.includes(option.value)}
            onClick={() => {
              toggle(option.value)
            }}
            sx={{ gap: 1.5, minWidth: 200 }}
          >
            {option.start}
            <Box sx={{ flex: 1, minWidth: 0 }} className="u-ellipsis">
              {option.item ?? option.name}
            </Box>
            <Box
              component="span"
              sx={{ display: 'flex', color: 'primary.main', width: 16 }}
            >
              {value.includes(option.value) && <Icon icon={Check} size={16} />}
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
