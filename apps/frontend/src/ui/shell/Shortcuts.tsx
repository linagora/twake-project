import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography
} from '@linagora/twake-mui'
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type ReactElement
} from 'react'
import { useNavigate } from 'react-router'

import { SMALL_DIALOG } from '@/ds/ConfirmDialog'
import { HintedSwitch } from '@/ds/HintedSwitch'
import { KeyList } from '@/ds/KeyList'
import { isPaletteKey, shortcutLabel } from '@/ui/agenda/SearchPalette'
import { useI18n } from '@/ui/i18n/useI18n'

const GO = {
  h: { path: '/', label: 'home.title' },
  b: { path: '/boards', label: 'boards.allBoards' },
  t: { path: '/today', label: 'agenda.today' },
  u: { path: '/upcoming', label: 'agenda.upcoming' },
  m: { path: '/mine', label: 'agenda.mine' },
  f: { path: '/filters', label: 'filters.title' }
} as const

const KEY = 'twake-tasks:shortcuts'

export function shortcutsOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

const NOT_TYPED = [
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit'
]

export function typing(event: Event): boolean {
  // A field in a shadow root (the feedback form) is retargeted to its host.
  const target = event.composedPath()[0] ?? event.target
  if (target instanceof HTMLInputElement)
    return !NOT_TYPED.includes(target.type)
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ['TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}

export function useShortcuts(actions: {
  newTask: () => void
  search: () => void
  help: () => void
}): void {
  const navigate = useNavigate()
  const going = useRef(false)

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    // A shortcut with Ctrl cannot be typed by mistake: it works in a field,
    // and with the single key shortcuts off.
    if (isPaletteKey(event)) {
      event.preventDefault()
      actions.search()
      return
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (typing(event) || !shortcutsOn()) return
    if (going.current) {
      going.current = false
      if (event.key in GO) {
        event.preventDefault()
        void navigate(GO[event.key as keyof typeof GO].path)
      }
      return
    }
    const action = {
      g: () => {
        going.current = true
      },
      q: actions.newTask,
      '/': actions.search,
      '?': actions.help
    }[event.key]
    if (!action) return
    event.preventDefault()
    action()
  })

  useEffect(() => {
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
    }
  }, [])
}

export function ShortcutsHelp({
  onClose
}: {
  onClose: () => void
}): ReactElement {
  const { t } = useI18n()
  const titleId = useId()
  const hintId = useId()
  const [on, setOn] = useState(shortcutsOn)
  const toggle = (next: boolean): void => {
    setOn(next)
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off')
    } catch {
      // Storage blocked: the shortcuts stay on.
    }
  }
  const rows = [
    { keys: ['q'], label: t('newTask.title') },
    { keys: [shortcutLabel()], label: t('search.label') },
    { keys: ['/'], label: t('search.label') },
    { keys: ['f'], label: t('boardFilter.shortcut') },
    ...Object.entries(GO).map(([key, { label }]) => ({
      keys: ['g', key],
      label: t(label)
    })),
    { keys: ['?'], label: t('shortcuts.title') }
  ]
  return (
    <Dialog
      open
      onClose={onClose}
      aria-labelledby={titleId}
      aria-describedby={hintId}
      size="small"
      slotProps={SMALL_DIALOG}
    >
      <DialogTitle id={titleId}>{t('shortcuts.title')}</DialogTitle>
      <DialogContent>
        <Typography id={hintId} className="u-mb-1">
          {t('shortcuts.hint')}
        </Typography>
        <HintedSwitch
          label={t('shortcuts.toggle')}
          hint={t('shortcuts.toggleHint')}
          checked={on}
          onChange={toggle}
        />
        <KeyList rows={rows} then={t('shortcuts.then')} />
      </DialogContent>
      <DialogActions>
        <Button variant="secondary" onClick={onClose}>
          {t('shortcuts.close')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
