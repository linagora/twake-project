import { Magnifier } from '@linagora/twake-icons'
import { Button, Link, Typography } from '@linagora/twake-mui'
import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type RefObject
} from 'react'
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router'

import type { BoardSummary } from '@/domain/board'
import { listBoards } from '@/domain/boardList'
import { EmptyState, ListSkeleton } from '@/ds/EmptyState'
import { fold, Highlight } from '@/ds/Highlight'
import { PageMain, PhoneSearchHeader, useNarrowScreen } from '@/ds/PhoneShell'
import { SearchBar } from '@/ds/SearchBar'
import { TaskGroup, TaskRow } from '@/ds/TaskList'
import { BoardChip } from '@/ds/BoardChip'
import { BoardIcon } from '@/ds/BoardIcon'
import { FoundBoardCard, FoundBoardGrid } from '@/ds/FoundBoardCard'
import { Group } from '@/ui/agenda/AgendaScreen'
import { ScopeBar, searchPath, useSearchScope } from '@/ui/agenda/SearchScope'
import { useBoardBackground } from '@/ui/boards/Backgrounds'
import { useBoardName, useProjectName } from '@/ui/boards/BoardsScreen'
import { useBoards } from '@/ui/queries/boards'
import { searchMinLength, useSearch } from '@/ui/queries/search'
import { OriginContext, PageCrumbs } from '@/ui/boards/Crumbs'
import { useI18n } from '@/ui/i18n/useI18n'
import { useDocumentTitle } from '@/ui/useDocumentTitle'

// As Twake Drive's search: the results follow the typing once it pauses.
export const RESULTS_DELAY = 250

export function useDelayed(value: string, delay: number): string {
  const [delayed, setDelayed] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDelayed(value)
    }, delay)
    return () => {
      window.clearTimeout(timer)
    }
  }, [value, delay])
  return delayed
}

/** The boards, under the names shown, whose name or key prefix `text` finds. */
export function useFoundBoards(text: string): BoardSummary[] {
  const boards = useBoards()
  const boardName = useBoardName()
  if (text.length < searchMinLength()) return []
  const folded = fold(text)
  return listBoards(
    (boards.data ?? [])
      .map(board => ({ ...board, name: boardName(board) }))
      .filter(
        board =>
          !board.archived &&
          (fold(board.name).includes(folded) ||
            fold(board.keyPrefix).startsWith(folded))
      )
  )
}

/** The phone's search field, which searches as one types. */
export function PhoneSearchBar({
  inputRef
}: {
  inputRef: RefObject<HTMLInputElement | null>
}): ReactElement {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { key } = useLocation()
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState(params.get('q') ?? '')
  const timer = useRef<number>(undefined)
  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    []
  )
  const search = (value: string) => {
    window.clearTimeout(timer.current)
    setParams(
      current => {
        const next = new URLSearchParams(current)
        next.set('q', value.trim())
        return next
      },
      { replace: true }
    )
  }

  return (
    <PhoneSearchHeader
      backLabel={t('search.close')}
      onBack={() => {
        // Opened by a link, the search has no page to go back to.
        if (key === 'default') void navigate('/')
        else void navigate(-1)
      }}
    >
      <SearchBar
        role="search"
        size="small"
        elevation={0}
        placeholder={t('search.label')}
        value={text}
        onChange={event => {
          const value = event.target.value
          setText(value)
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => {
            search(value)
          }, RESULTS_DELAY)
        }}
        onSubmit={() => {
          search(text)
        }}
        componentsProps={{
          inputBase: {
            // Opened to type in it.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus: true,
            inputRef,
            inputProps: { type: 'search', maxLength: 200 }
          }
        }}
      />
    </PhoneSearchHeader>
  )
}

const SHOWN_BOARDS = 5

function BoardResults({
  text,
  found
}: {
  text: string
  found: BoardSummary[]
}): ReactElement | null {
  const { t } = useI18n()
  const projectName = useProjectName()
  const narrow = useNarrowScreen()
  const [expanded, setExpanded] = useState(false)
  if (found.length === 0) return null
  const shown = expanded ? found : found.slice(0, SHOWN_BOARDS)
  const more = shown.length < found.length && (
    <Button
      variant="text"
      className="u-mb-1"
      onClick={() => {
        setExpanded(true)
      }}
    >
      {t('search.allBoards', { smart_count: found.length })}
    </Button>
  )
  if (!narrow) {
    return (
      <TaskGroup bare label={t('boards.title')} count={found.length}>
        <FoundBoardGrid label={t('boards.title')}>
          {shown.map(board => (
            <FoundBoard key={board.id} board={board} text={text} />
          ))}
        </FoundBoardGrid>
        {more}
      </TaskGroup>
    )
  }
  return (
    <>
      <TaskGroup label={t('boards.title')} count={found.length}>
        {shown.map(board => (
          <TaskRow
            key={board.id}
            label={board.name}
            leading={(Array.from(board.name)[0] ?? '').toUpperCase()}
            title={
              <Link component={RouterLink} to={`/boards/${board.id}`}>
                <Highlight text={board.name} query={text} />
              </Link>
            }
            context={projectName(board.project)}
            facts={
              <>
                <BoardChip label={board.keyPrefix} />
                {board.project.managed && (
                  <BoardChip
                    label={t('boards.spaceChip')}
                    hint={t('boards.spaceHint', { name: board.project.name })}
                  />
                )}
              </>
            }
          />
        ))}
      </TaskGroup>
      {more}
    </>
  )
}

function FoundBoard({
  board,
  text
}: {
  board: BoardSummary
  text: string
}): ReactElement {
  const { t } = useI18n()
  const projectName = useProjectName()
  return (
    <FoundBoardCard
      label={board.name}
      icon={
        <BoardIcon
          name={board.name}
          icon={board.icon}
          cover={useBoardBackground(board)}
          inbox={board.inbox}
          size={36}
        />
      }
      title={
        <RouterLink to={`/boards/${board.id}`}>
          <Highlight text={board.name} query={text} tone="bold" />
        </RouterLink>
      }
      subtitle={`${projectName(board.project)} · ${board.keyPrefix}`}
      open={
        board.openTasks === 0
          ? t('boards.noOpenTasks')
          : t('boards.openTasks', { smart_count: board.openTasks })
      }
      late={
        board.lateTasks > 0
          ? t('boards.lateTasks', { smart_count: board.lateTasks })
          : undefined
      }
    />
  )
}

export function SearchScreen(): ReactElement {
  const { t } = useI18n()
  const narrow = useNarrowScreen()
  const [params] = useSearchParams()
  const text = params.get('q')?.trim() ?? ''
  const [chosenScope, setScope] = useSearchScope()
  // A phone has no choice of kind: a kind set on a wide screen is left out.
  const scope = narrow ? { ...chosenScope, kind: undefined } : chosenScope
  const { kind, ...taskScope } = scope
  const results = useSearch(kind === 'boards' ? '' : text, taskScope)
  const boards = useBoards()
  const minLength = searchMinLength()
  const searching = text.length >= minLength
  useDocumentTitle(t('search.label'))

  // The boards found are not tasks: a scope on tasks leaves them out, unless
  // only boards are listed, where that scope is hidden.
  const foundBoards = useFoundBoards(
    kind === 'tasks' ||
      (kind !== 'boards' &&
        (scope.board !== undefined || scope.status === 'done'))
      ? ''
      : text
  )
  const tasksFound = kind !== 'boards' && results.data
  const found =
    searching && (tasksFound || kind === 'boards') && !boards.isPending
      ? [
          tasksFound &&
            results.data.length > 0 &&
            t('search.found', { smart_count: results.data.length, text }),
          foundBoards.length > 0 &&
            t('search.boardsFound', { smart_count: foundBoards.length })
        ]
          .filter(Boolean)
          .join('. ')
      : ''
  const status = <span role="status">{found}</span>

  const origin = {
    icon: Magnifier,
    label: t('search.label'),
    to: text ? searchPath(text, scope) : '/search'
  }

  return (
    <OriginContext value={origin}>
      <PageMain>
        {narrow ? (
          <>
            <h1 className="u-visuallyhidden">{t('search.label')}</h1>
            <p className="u-visuallyhidden">{status}</p>
          </>
        ) : (
          <PageCrumbs origin={origin} heading subtitle={status} />
        )}
        {results.isError && (
          <Typography role="alert">{t('search.failed')}</Typography>
        )}
        {text !== '' && !searching && (
          <Typography>{t('search.tooShort', { count: minLength })}</Typography>
        )}
        {searching && <ScopeBar scope={scope} onChange={setScope} />}
        {searching && (
          <BoardResults key={text} text={text} found={foundBoards} />
        )}
        {searching && kind !== 'boards' && results.isPending && (
          <ListSkeleton label={t('app.loading')} />
        )}
        {tasksFound && results.data.length === 0 && (
          <EmptyState
            icon={Magnifier}
            title={t('search.empty')}
            text={t('search.emptyHint')}
          />
        )}
        {kind === 'boards' && searching && foundBoards.length === 0 && (
          <EmptyState
            icon={Magnifier}
            title={t('search.noResults')}
            text={t('search.emptyHint')}
          />
        )}
        {tasksFound && results.data.length > 0 && (
          <Group
            label={t('search.kinds.tasks')}
            tasks={results.data}
            highlight={text}
          />
        )}
      </PageMain>
    </OriginContext>
  )
}
