import { Restore, Trash } from '@linagora/twake-icons'
import { Alert, Button, useBreakpoints } from '@linagora/twake-mui'
import { useState, type ReactElement } from 'react'

import { ConfirmDialog } from '@/ds/ConfirmDialog'
import { Icon } from '@/ds/Icon'
import { SelectionBar, ToastAboveBar } from '@/ds/SelectionBar'
import type { Selection } from '@/ui/boards/Selection'
import { useBinChange, type BinItems } from '@/ui/queries/boards'
import { useI18n } from '@/ui/i18n/useI18n'

export const countOf = (items: BinItems): number =>
  items.boards.length +
  items.tasks.reduce((sum, each) => sum + each.taskIds.length, 0)

/** Restores everything in the Bin, or deletes for good what the person may. */
export function BinActions({
  everything,
  purgeable
}: {
  everything: BinItems
  purgeable: BinItems
}): ReactElement | null {
  const { t } = useI18n()
  const { isMobile } = useBreakpoints()
  const restore = useBinChange('restore')
  const purge = useBinChange('purge')
  const [asking, setAsking] = useState<'restore' | 'purge' | null>(null)
  if (countOf(everything) === 0) return null
  const change = asking === 'restore' ? restore : purge
  const items = asking === 'restore' ? everything : purgeable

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
      {countOf(purgeable) > 0 && (
        <Button
          variant="secondary"
          color="error"
          startIcon={<Icon icon={Trash} />}
          onClick={() => {
            purge.reset()
            setAsking('purge')
          }}
        >
          {t(isMobile ? 'bin.emptyAll' : 'archive.emptyTrashAction')}
        </Button>
      )}
      {asking && (
        <ConfirmDialog
          icon={asking === 'restore' ? Restore : Trash}
          tone={asking === 'restore' ? 'primary' : 'error'}
          labels={{
            title: t(
              asking === 'restore' ? 'bin.restoreAllTitle' : 'bin.emptyTitle'
            ),
            text: t(
              asking === 'restore' ? 'bin.restoreAllText' : 'bin.emptyText',
              { smart_count: countOf(items) }
            ),
            cancel: t('archive.cancel'),
            confirm: t(
              asking === 'restore'
                ? 'archive.restoreAll'
                : 'archive.emptyTrashAction'
            )
          }}
          pending={change.isPending}
          error={change.isError && t('archive.failed')}
          onCancel={() => {
            setAsking(null)
          }}
          onConfirm={() => {
            change.mutate(items, {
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

/** The selection bar of the Bin: restores the items picked, or deletes them for good. */
export function PickedItems({
  selection,
  picked,
  purgeable
}: {
  selection: Selection
  picked: BinItems
  purgeable: boolean
}): ReactElement {
  const { t } = useI18n()
  const restore = useBinChange('restore')
  const purge = useBinChange('purge')
  const [asking, setAsking] = useState(false)
  const [notice, setNotice] = useState<{
    count: number
    failed: boolean
  } | null>(null)
  const count = countOf(picked)

  return (
    <>
      {count > 0 && (
        <div className="u-mb-1">
          <SelectionBar
            label={t('bin.selection')}
            count={count}
            countLabel={t('ActionsBar.selected_light', { smart_count: count })}
            clearLabel={t('bulk.clear')}
            moreLabel={t('bulk.more')}
            disabled={restore.isPending || purge.isPending}
            actions={[
              {
                name: 'restore',
                icon: Restore,
                label: t('archive.restore'),
                onClick: () => {
                  setNotice(null)
                  restore.mutate(picked, {
                    onSuccess: () => {
                      selection.clear()
                      setNotice({ count, failed: false })
                    },
                    onError: () => {
                      setNotice({ count, failed: true })
                    }
                  })
                }
              },
              ...(purgeable
                ? [
                    {
                      name: 'purge',
                      icon: Trash,
                      label: t('archive.deleteForGood'),
                      danger: true,
                      popup: 'dialog' as const,
                      onClick: () => {
                        purge.reset()
                        setAsking(true)
                      }
                    }
                  ]
                : [])
            ]}
            opened={asking ? 'purge' : null}
            onClear={selection.clear}
          />
        </div>
      )}
      {asking && (
        <ConfirmDialog
          icon={Trash}
          labels={{
            title: t('bin.deleteSomeTitle', { smart_count: count }),
            text: t('bin.emptyText', { smart_count: count }),
            cancel: t('archive.cancel'),
            confirm: t('archive.deleteForGood')
          }}
          pending={purge.isPending}
          error={purge.isError && t('archive.purgeFailed')}
          onCancel={() => {
            setAsking(false)
          }}
          onConfirm={() => {
            purge.mutate(picked, {
              onSuccess: () => {
                selection.clear()
                setAsking(false)
              }
            })
          }}
        />
      )}
      {notice && (
        <ToastAboveBar
          open
          autoHideDuration={notice.failed ? null : 6000}
          onClose={(_, reason) => {
            if (reason !== 'clickaway') setNotice(null)
          }}
        >
          {notice.failed ? (
            <Alert
              severity="error"
              onClose={() => {
                setNotice(null)
              }}
            >
              {t('archive.failed')}
            </Alert>
          ) : (
            <Alert severity="success" role="status">
              {t('bin.restoredSome', { smart_count: notice.count })}
            </Alert>
          )}
        </ToastAboveBar>
      )}
    </>
  )
}
