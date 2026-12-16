import { Magnifier, Plus, Right } from '@linagora/twake-icons'
import { useState, type ReactElement } from 'react'
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router'

import { displayName } from '@/domain/person'
import { BoardNavIcon } from '@/ds/BoardNavIcon'
import {
  CommandPalette,
  PaletteChip,
  PaletteToggleGroup,
  type PaletteEntry,
  type PaletteSection
} from '@/ds/CommandPalette'
import { fold, Highlight } from '@/ds/Highlight'
import { Icon } from '@/ds/Icon'
import { TaskIcon } from '@/ds/TaskIcon'
import {
  KINDS,
  searchPath,
  useSearchScope,
  type PageScope
} from '@/ui/agenda/SearchScope'
import {
  RESULTS_DELAY,
  useDelayed,
  useFoundBoards
} from '@/ui/agenda/SearchScreen'
import { useBoardName, useProjectName } from '@/ui/boards/BoardsScreen'
import { useI18n } from '@/ui/i18n/useI18n'
import { searchMinLength, useSearch } from '@/ui/queries/search'

const SHOWN = 5

const PAGES = [
  ['/boards', 'boards.title'],
  ['/today', 'agenda.today'],
  ['/upcoming', 'agenda.upcoming'],
  ['/mine', 'agenda.mine'],
  ['/filters', 'filters.title'],
  ['/notifications', 'notifications.title'],
  ['/archives', 'boards.archives'],
  ['/settings', 'settings.title'],
  ['/bin', 'bin.title']
] as const

const CREATE_TASK = 'create-task'

const isMac = (): boolean => /Mac|iPhone|iPad/.test(navigator.userAgent)

export const shortcutLabel = (): string => (isMac() ? '⌘ K' : 'Ctrl K')

/** Ctrl K, or Cmd K on a Mac, opens and closes the palette from anywhere. */
export function isPaletteKey(event: KeyboardEvent): boolean {
  return (
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey &&
    (event.key.toLowerCase() === 'k' ||
      // A Cyrillic layout writes л on that key: it is still Ctrl K.
      (!/^[a-z]$/i.test(event.key) && event.code === 'KeyK'))
  )
}

function useSections(
  query: string,
  scope: PageScope
): { sections: PaletteSection[]; loading: boolean; message: string | null } {
  const { t } = useI18n()
  const projectName = useProjectName()
  const boardName = useBoardName()
  const minLength = searchMinLength()
  const searching = query.length >= minLength
  const { kind, ...taskScope } = scope
  const boards = useFoundBoards(kind === 'tasks' ? '' : query)
  const tasks = useSearch(kind === 'boards' ? '' : query, taskScope)
  const bold = (text: string) => (
    <Highlight text={text} query={query} tone="bold" />
  )

  const boardEntries = boards.slice(0, SHOWN).map(board => ({
    id: `board-${board.id}`,
    to: `/boards/${board.id}`,
    icon: <Icon icon={BoardNavIcon} size={18} color="currentColor" />,
    label: bold(board.name),
    meta: bold(board.keyPrefix),
    chip: projectName(board.project)
  }))
  const taskEntries = (tasks.data ?? []).slice(0, SHOWN).map(task => ({
    id: task.id,
    to: `/boards/${task.boardId}?${new URLSearchParams({
      task: task.key,
      ...(task.match?.field === 'comment' && {
        comment: task.match.commentId
      })
    }).toString()}`,
    icon: <Icon icon={TaskIcon} size={18} color="currentColor" />,
    label: bold(task.title),
    meta: task.match?.field === 'key' ? bold(task.key) : task.key,
    chip: boardName({ id: task.boardId, name: task.boardName }),
    detail: (task.match?.field === 'previousKey' ||
      task.match?.field === 'description' ||
      task.match?.field === 'comment') && (
      <>
        {task.match.field === 'comment'
          ? t('search.match.comment', {
              name: displayName(task.match.author)
            })
          : t(`search.match.${task.match.field}`)}{' '}
        {bold(task.match.text)}
      </>
    )
  }))
  const folded = fold(query)
  const actionEntries: PaletteEntry[] = kind
    ? []
    : [
        ...(query
          ? [
              {
                id: CREATE_TASK,
                icon: <Icon icon={Plus} size={18} color="currentColor" />,
                label: t('search.createTask', { title: query })
              }
            ]
          : []),
        ...PAGES.filter(([, label]) => fold(t(label)).includes(folded)).map(
          ([to, label]) => ({
            id: `page-${to}`,
            to,
            icon: <Icon icon={Right} size={18} color="currentColor" />,
            label: t('search.goTo', { page: t(label) })
          })
        )
      ]

  const sections = [
    { name: t('search.kinds.boards'), entries: searching ? boardEntries : [] },
    { name: t('search.kinds.tasks'), entries: searching ? taskEntries : [] },
    { name: t('search.actions'), entries: actionEntries }
  ].filter(section => section.entries.length > 0)

  return {
    sections,
    loading: searching && kind !== 'boards' && tasks.isPending,
    message:
      query !== '' && !searching
        ? t('search.tooShort', { count: minLength })
        : tasks.isError
          ? t('search.failed')
          : searching && sections.length === 0
            ? t('search.noResults')
            : null
  }
}

/**
 * Opens over the page, from the app bar or Ctrl K: the boards, the tasks and
 * the pages that answer, then the way to the full results.
 */
export function SearchPalette({
  onNewTask,
  onClose
}: {
  onNewTask: (title: string) => void
  onClose: () => void
}): ReactElement {
  const { t } = useI18n()
  const navigate = useNavigate()
  // Opened over the results, it starts from their search.
  const onResults = useLocation().pathname === '/search'
  const [params] = useSearchParams()
  const [pageScope] = useSearchScope()
  const [text, setText] = useState(onResults ? (params.get('q') ?? '') : '')
  const [kind, setKind] = useState(onResults ? pageScope.kind : undefined)
  const [includeDone, setIncludeDone] = useState(
    onResults && pageScope.status !== 'open'
  )
  const query = useDelayed(text.trim(), RESULTS_DELAY)
  const scope: PageScope = {
    kind,
    status: includeDone ? undefined : 'open',
    board: onResults ? pageScope.board : undefined
  }
  const { sections, loading, message } = useSections(query, scope)
  const shortcut = shortcutLabel()

  const go = (to: string) => {
    onClose()
    void navigate(to)
  }

  return (
    <CommandPalette
      label={t('search.label')}
      shortcut={shortcut}
      value={text}
      onChange={setText}
      filters={
        <>
          <PaletteToggleGroup
            exclusive
            size="small"
            value={kind ?? 'all'}
            aria-label={t('search.kind')}
            onChange={(_event, next: (typeof KINDS)[number] | null) => {
              if (next) setKind(next === 'all' ? undefined : next)
            }}
          >
            {KINDS.map(value => (
              <PaletteChip key={value} value={value}>
                {t(`search.kinds.${value}`)}
              </PaletteChip>
            ))}
          </PaletteToggleGroup>
          {kind !== 'boards' && (
            <PaletteChip
              value="done"
              size="small"
              selected={includeDone}
              onChange={() => {
                setIncludeDone(!includeDone)
              }}
            >
              {t('search.includeDone')}
            </PaletteChip>
          )}
        </>
      }
      sections={sections}
      more={
        query.length >= searchMinLength()
          ? {
              id: 'see-all',
              to: searchPath(query, scope),
              icon: <Icon icon={Magnifier} size={16} color="currentColor" />,
              label: t('search.seeAll')
            }
          : null
      }
      loading={loading}
      message={message}
      hints={[t('search.enterHint'), t('search.closeHint', { shortcut })]}
      link={RouterLink}
      ready={query === text.trim()}
      onChoose={entry => {
        if (entry.id === CREATE_TASK) {
          onClose()
          onNewTask(query)
        } else if (entry.to !== undefined) go(entry.to)
      }}
      onSearch={() => {
        if (text.trim().length >= searchMinLength())
          go(searchPath(text.trim(), scope))
      }}
      onClose={onClose}
    />
  )
}
