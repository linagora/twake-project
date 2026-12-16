import { ToggleButton } from '@linagora/twake-mui'
import type { ReactElement } from 'react'
import { useSearchParams } from 'react-router'

import type { SearchScope } from '@/application/boards'
import { FilterBar, FilterChip } from '@/ds/FilterBar'
import { ChipToggleGroup, ViewToggleGroup } from '@/ds/PageHeader'
import { useNarrowScreen } from '@/ds/PhoneShell'
import { useFilterBoards } from '@/ui/agenda/filterBoards'
import { useI18n } from '@/ui/i18n/useI18n'

const STATUSES = ['all', 'open', 'done'] as const
export const KINDS = ['all', 'tasks', 'boards'] as const

/** What the search lists: `kind` leaves out the boards or the tasks. */
export interface PageScope extends SearchScope {
  kind?: 'tasks' | 'boards' | undefined
}

const KEYS = ['kind', 'status', 'board'] as const

export function searchPath(text: string, scope: PageScope = {}): string {
  const params = new URLSearchParams({ q: text })
  for (const key of KEYS) {
    const value = scope[key]
    if (value) params.set(key, value)
  }
  return `/search?${params.toString()}`
}

/** `?kind=`, `?status=` and `?board=` narrow the results, so a reload keeps them. */
export function useSearchScope(): [PageScope, (scope: PageScope) => void] {
  const [params, setParams] = useSearchParams()
  const kind = params.get('kind')
  const status = params.get('status')
  const board = params.get('board')
  const scope: PageScope = {
    ...((kind === 'tasks' || kind === 'boards') && { kind }),
    ...((status === 'open' || status === 'done') && { status }),
    ...(board && { board })
  }
  const change = (next: PageScope) => {
    setParams(
      current => {
        const updated = new URLSearchParams(current)
        for (const key of KEYS) {
          const value = next[key]
          if (value) updated.set(key, value)
          else updated.delete(key)
        }
        return updated
      },
      { replace: true }
    )
  }
  return [scope, change]
}

export function ScopeBar({
  scope,
  onChange
}: {
  scope: PageScope
  onChange: (scope: PageScope) => void
}): ReactElement {
  const { t } = useI18n()
  const boards = useFilterBoards()
  const board = scope.board
  // A phone searches everything, and filters on chips.
  const phone = useNarrowScreen()
  const StatusGroup = phone ? ChipToggleGroup : ViewToggleGroup
  return (
    <FilterBar
      role="group"
      label={t('search.scope')}
      onEscape={() => undefined}
    >
      {!phone && (
        <ViewToggleGroup
          exclusive
          size="small"
          value={scope.kind ?? 'all'}
          aria-label={t('search.kind')}
          onChange={(_event, kind: (typeof KINDS)[number] | null) => {
            if (kind)
              onChange({ ...scope, kind: kind === 'all' ? undefined : kind })
          }}
        >
          {KINDS.map(kind => (
            <ToggleButton key={kind} value={kind}>
              {t(`search.kinds.${kind}`)}
            </ToggleButton>
          ))}
        </ViewToggleGroup>
      )}
      {scope.kind !== 'boards' && (
        <StatusGroup
          exclusive
          size="small"
          value={scope.status ?? 'all'}
          aria-label={t('search.status')}
          onChange={(_event, status: (typeof STATUSES)[number] | null) => {
            if (status)
              onChange({
                ...scope,
                status: status === 'all' ? undefined : status
              })
          }}
        >
          {STATUSES.map(status => (
            <ToggleButton key={status} value={status}>
              {t(`search.statuses.${status}`)}
            </ToggleButton>
          ))}
        </StatusGroup>
      )}
      {scope.kind !== 'boards' && (
        <FilterChip
          single
          name={t('filters.board')}
          shown={board ? boards.labelOf(board) : ''}
          removeLabel={t('search.anyBoard')}
          options={boards.options}
          value={board ? [board] : []}
          onChange={([picked]) => {
            onChange({ ...scope, board: picked })
          }}
        />
      )}
    </FilterBar>
  )
}
