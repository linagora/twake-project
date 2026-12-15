import { Magnifier, Right } from '@linagora/twake-icons'
import {
  Box,
  Dialog,
  ListItemSkeleton,
  MenuItem,
  MenuList,
  styled,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@linagora/twake-mui'
import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type ElementType,
  type ReactElement,
  type ReactNode
} from 'react'

import { BoardChip } from '@/ds/BoardChip'
import { Icon } from '@/ds/Icon'
import { Kbd } from '@/ds/SearchBar'

const ellipsis = {
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap'
} as const

export const PaletteToggleGroup = styled(ToggleButtonGroup)({ gap: 8 })

// Three `&`, to outrank twake-mui's rules for a button in a group.
export const PaletteChip = styled(ToggleButton)(({ theme }) => ({
  '&&&': {
    height: 28,
    margin: 0,
    padding: theme.spacing(0, 1.25),
    border: 0,
    borderRadius: 8,
    textTransform: 'none',
    fontSize: 13,
    fontWeight: 400,
    color: theme.vars.palette.text.primary,
    backgroundColor: theme.vars.palette.background.default
  },
  '&&&.Mui-selected': {
    color: theme.vars.palette.primary.main,
    backgroundColor: theme.alpha(theme.vars.palette.primary.main, 0.12)
  }
}))

export interface PaletteEntry {
  id: string
  icon: ReactNode
  label: ReactNode
  /** Why it answers, when its name does not show it: a line of its own. */
  detail?: ReactNode
  /** Its key, beside it. */
  meta?: ReactNode
  /** Where it is, in a chip after the key. */
  chip?: string
  /** A link, for the browser; choosing it still calls `onChoose`. */
  to?: string
}

export interface PaletteSection {
  name: string
  entries: PaletteEntry[]
}

/**
 * A search over the page: the field, its filters, the answers by section,
 * then `more`, the way to the full results, in the primary colour. The field
 * keeps the focus; the arrows move through the answers, Enter chooses one.
 */
export function CommandPalette({
  label,
  shortcut,
  value,
  onChange,
  filters,
  sections,
  more,
  loading,
  message,
  hints,
  link,
  ready,
  onChoose,
  onSearch,
  onClose
}: {
  label: string
  shortcut: string
  value: string
  onChange: (value: string) => void
  filters: ReactNode
  sections: PaletteSection[]
  more: PaletteEntry | null
  loading: boolean
  message: string | null
  hints: string[]
  /** The app's link, which an entry with a `to` is. */
  link: ElementType
  /** False while the answers lag behind the typing: Enter then searches. */
  ready: boolean
  onChoose: (entry: PaletteEntry) => void
  onSearch: () => void
  onClose: () => void
}): ReactElement {
  const listId = useId()
  const [picked, setPicked] = useState(0)
  const entries = [
    ...sections.flatMap(section => section.entries),
    ...(more ? [more] : [])
  ]
  const selected = Math.min(picked, Math.max(entries.length - 1, 0))
  const current = ready ? entries[selected] : undefined
  const optionId = (entry: PaletteEntry) => `${listId}-${entry.id}`

  let index = 0
  const option = (entry: PaletteEntry, primary = false) => {
    const at = index++
    return (
      <PaletteOption
        key={entry.id}
        id={optionId(entry)}
        entry={entry}
        link={entry.to === undefined ? undefined : link}
        primary={primary}
        selected={at === selected}
        onHover={() => {
          setPicked(at)
        }}
        onChoose={() => {
          onChoose(entry)
        }}
      />
    )
  }

  return (
    <Dialog
      open
      onClose={onClose}
      // At the top, so that the list grows downwards as answers come.
      sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}
      slotProps={{
        paper: {
          'aria-label': label,
          sx: {
            width: 640,
            maxWidth: 'calc(100% - 32px)',
            mt: '90px',
            mx: 2,
            borderRadius: '12px',
            overflow: 'hidden'
          }
        }
      }}
    >
      <Box sx={{ p: 2 }}>
        <Box
          component="form"
          role="search"
          onSubmit={event => {
            event.preventDefault()
            if (current) onChoose(current)
            else onSearch()
          }}
          sx={{
            height: 44,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 2,
            borderRadius: 100,
            bgcolor: 'background.default'
          }}
        >
          <Box
            component="span"
            sx={{ display: 'flex', color: 'text.secondary' }}
          >
            <Icon icon={Magnifier} size={16} color="currentColor" />
          </Box>
          <Box
            component="input"
            type="search"
            // The palette is opened to type in it.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            maxLength={200}
            role="combobox"
            aria-label={label}
            aria-autocomplete="list"
            aria-expanded={entries.length > 0}
            aria-controls={listId}
            aria-activedescendant={current ? optionId(current) : undefined}
            placeholder={label}
            value={value}
            onChange={event => {
              onChange(event.target.value)
              setPicked(0)
            }}
            onKeyDown={event => {
              if (entries.length === 0) return
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setPicked((selected + 1) % entries.length)
              } else if (event.key === 'ArrowUp') {
                event.preventDefault()
                setPicked((selected - 1 + entries.length) % entries.length)
              }
            }}
            sx={{
              flex: 1,
              minWidth: 0,
              border: 0,
              outline: 0,
              bgcolor: 'transparent',
              color: 'text.primary',
              font: 'inherit',
              fontSize: 15,
              '&::-webkit-search-cancel-button': { display: 'none' }
            }}
          />
          <Kbd sx={{ bgcolor: 'background.paper' }}>{shortcut}</Kbd>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
          {filters}
        </Box>
      </Box>
      <Box sx={{ maxHeight: '50vh', overflow: 'auto', pb: 0.5 }}>
        {message && !loading && (
          <Typography
            role="status"
            color="textSecondary"
            sx={{ px: 3, py: 1.5, fontSize: 14 }}
          >
            {message}
          </Typography>
        )}
        <MenuList
          id={listId}
          role="listbox"
          aria-label={label}
          // The field keeps the focus and moves through the options itself.
          autoFocus={false}
          variant="menu"
          disablePadding
        >
          {sections.map(section => (
            <Fragment key={section.name}>
              <Typography
                component="li"
                role="presentation"
                variant="caption"
                color="textSecondary"
                sx={{ display: 'block', px: 3, pt: 1, pb: 0.5 }}
              >
                {section.name}
              </Typography>
              {section.entries.map(entry => option(entry))}
            </Fragment>
          ))}
          {loading && (
            <>
              <ListItemSkeleton />
              <ListItemSkeleton />
            </>
          )}
          {more && option(more, true)}
        </MenuList>
      </Box>
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', md: 'flex' },
          gap: 2,
          px: 3,
          py: 1.5,
          mt: 0.5,
          borderTop: 1,
          borderColor: 'divider',
          typography: 'caption',
          color: 'text.secondary'
        }}
      >
        {hints.map(hint => (
          <span key={hint}>{hint}</span>
        ))}
      </Box>
    </Dialog>
  )
}

function PaletteOption({
  id,
  entry,
  link,
  primary,
  selected,
  onHover,
  onChoose
}: {
  id: string
  entry: PaletteEntry
  link: ElementType | undefined
  primary: boolean
  selected: boolean
  onHover: () => void
  onChoose: () => void
}): ReactElement {
  const ref = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (selected) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [selected])
  return (
    <MenuItem
      id={id}
      ref={ref}
      {...(link && { component: link, to: entry.to })}
      role="option"
      aria-selected={selected}
      selected={selected}
      tabIndex={-1}
      onMouseMove={selected ? undefined : onHover}
      onClick={event => {
        event.preventDefault()
        onChoose()
      }}
      sx={{
        minHeight: 44,
        mx: 1,
        px: 2,
        gap: 1.5,
        borderRadius: 2,
        fontSize: 14,
        '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'action.selected' },
        ...(primary && { mt: 0.5, color: 'primary.main', fontWeight: 500 })
      }}
    >
      <Box
        component="span"
        sx={{
          display: 'flex',
          flex: 'none',
          color: primary ? 'inherit' : 'text.icon'
        }}
      >
        {entry.icon}
      </Box>
      <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
        <Box component="span" sx={ellipsis}>
          {entry.label}
        </Box>
        {entry.detail && (
          <Typography
            component="span"
            variant="caption"
            color="textSecondary"
            sx={ellipsis}
          >
            {entry.detail}
          </Typography>
        )}
      </Box>
      {entry.meta && (
        <Typography
          component="span"
          variant="body2"
          color="textSecondary"
          sx={{ flex: 'none', fontSize: 13 }}
        >
          {entry.meta}
        </Typography>
      )}
      {entry.chip && (
        <Box component="span" sx={{ flex: 'none', maxWidth: 160 }}>
          <BoardChip label={entry.chip} />
        </Box>
      )}
      {primary && <Icon icon={Right} size={12} color="currentColor" />}
    </MenuItem>
  )
}
