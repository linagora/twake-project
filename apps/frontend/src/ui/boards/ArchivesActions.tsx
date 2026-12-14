import { Restore, Trash } from '@linagora/twake-icons'
import { Button } from '@linagora/twake-mui'
import type { UseMutationResult } from '@tanstack/react-query'
import { useState, type ReactElement } from 'react'

import { ConfirmDialog } from '@/ds/ConfirmDialog'
import { Icon } from '@/ds/Icon'
import { isArchivable, type BoardSummary } from '@/domain/board'
import {
  useDeleteBoards,
  useDeleteBoardsForGood,
  useRestoreBoards,
  useUnarchiveBoards
} from '@/ui/queries/boards'
import { useI18n } from '@/ui/i18n/useI18n'

type Asking = 'restore' | 'delete'
type BulkChange = UseMutationResult<void, Error, string[]>

/** Restores, or moves to the Bin, every archived board the person administers. */
export function ArchivesActions({
  archived
}: {
  archived: BoardSummary[]
}): ReactElement | null {
  return (
    <BulkBoardActions
      page="archive"
      ids={archived.filter(isArchivable).map(board => board.id)}
      restore={useUnarchiveBoards()}
      remove={useDeleteBoards()}
    />
  )
}

/** Restores, or deletes for good, every board in the Bin. */
export function BinActions({ ids }: { ids: string[] }): ReactElement | null {
  return (
    <BulkBoardActions
      page="bin"
      ids={ids}
      restore={useRestoreBoards()}
      remove={useDeleteBoardsForGood()}
    />
  )
}

function BulkBoardActions({
  page,
  ids,
  restore,
  remove
}: {
  page: 'archive' | 'bin'
  ids: string[]
  restore: BulkChange
  remove: BulkChange
}): ReactElement | null {
  const { t } = useI18n()
  const [asking, setAsking] = useState<Asking | null>(null)
  if (ids.length === 0) return null
  const change = asking === 'restore' ? restore : remove

  return (
    <>
      <Button
        variant="secondary"
        startIcon={<Icon icon={Restore} />}
        onClick={() => {
          restore.reset()
          setAsking('restore')
        }}
      >
        {t('archive.restoreAll')}
      </Button>
      <Button
        variant="secondary"
        color="error"
        startIcon={<Icon icon={Trash} />}
        onClick={() => {
          remove.reset()
          setAsking('delete')
        }}
      >
        {t('archive.deleteAll')}
      </Button>
      {asking && (
        <ConfirmDialog
          icon={asking === 'restore' ? Restore : Trash}
          tone={asking === 'restore' ? 'primary' : 'error'}
          labels={{
            title: t(
              asking === 'restore'
                ? 'archive.restoreAllTitle'
                : `${page}.deleteAllTitle`
            ),
            text: t(
              asking === 'restore'
                ? `${page}.restoreAllText`
                : `${page}.deleteAllText`,
              { smart_count: ids.length }
            ),
            cancel: t('archive.cancel'),
            confirm: t(
              asking === 'restore' ? 'archive.restoreAll' : 'archive.deleteAll'
            )
          }}
          pending={change.isPending}
          error={change.isError && t('archive.failed')}
          onCancel={() => {
            setAsking(null)
          }}
          onConfirm={() => {
            change.mutate(ids, {
              onSuccess: () => {
                setAsking(null)
              }
            })
          }}
        />
      )}
    </>
  )
}
