import { Restore, Trash } from '@linagora/twake-icons'
import { Alert, Link, Typography } from '@linagora/twake-mui'
import { useState, type ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'

import { BoardIcon } from '@/ds/BoardIcon'
import { ConfirmDialog } from '@/ds/ConfirmDialog'
import { SelectionBar, ToastAboveBar } from '@/ds/SelectionBar'
import { ShelfBoardRow, ShelfList, ShelfSelect } from '@/ds/ShelfList'
import { isArchivable, type BoardSummary } from '@/domain/board'
import { useBoardBackground } from '@/ui/boards/Backgrounds'
import { useBoardName, useBoardSubtitle } from '@/ui/boards/BoardsScreen'
import { useBoardSelection, type Selection } from '@/ui/boards/Selection'
import { useDeleteBoards, useUnarchiveBoards } from '@/ui/queries/boards'
import { useI18n } from '@/ui/i18n/useI18n'

/** The archived boards as rows, the ones the person administers to pick. */
export function ArchivedBoards({
  label,
  boards
}: {
  label: string
  boards: BoardSummary[]
}): ReactElement {
  const { t } = useI18n()
  const selection = useBoardSelection([
    boards.filter(isArchivable).map(board => board.id)
  ])
  const restore = useUnarchiveBoards()
  const remove = useDeleteBoards()
  const [asking, setAsking] = useState(false)
  const [notice, setNotice] = useState<{
    count: number
    failed: boolean
  } | null>(null)
  const { ids } = selection
  const count = ids.length

  return (
    <>
      {count > 0 && (
        <div className="u-mb-1">
          <SelectionBar
            label={t('archive.selection')}
            count={count}
            countLabel={t('ActionsBar.selected_light', { smart_count: count })}
            clearLabel={t('bulk.clear')}
            moreLabel={t('bulk.more')}
            disabled={restore.isPending || remove.isPending}
            actions={[
              {
                name: 'restore',
                icon: Restore,
                label: t('archive.restore'),
                onClick: () => {
                  setNotice(null)
                  restore.mutate(ids, {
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
              {
                name: 'bin',
                icon: Trash,
                label: t('archive.moveToBin'),
                danger: true,
                popup: 'dialog',
                onClick: () => {
                  remove.reset()
                  setAsking(true)
                }
              }
            ]}
            opened={asking ? 'bin' : null}
            onClear={selection.clear}
          />
        </div>
      )}
      <ShelfList label={label}>
        {boards.map(board => (
          <ArchivedRow key={board.id} board={board} selection={selection} />
        ))}
      </ShelfList>
      {asking && (
        <ConfirmDialog
          icon={Trash}
          labels={{
            title: t('archive.moveToBinTitle', { smart_count: count }),
            text: t('archive.moveAllToBinText', { smart_count: count }),
            cancel: t('archive.cancel'),
            confirm: t('archive.moveToBin')
          }}
          pending={remove.isPending}
          error={remove.isError && t('archive.failed')}
          onCancel={() => {
            setAsking(false)
          }}
          onConfirm={() => {
            remove.mutate(ids, {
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
              {t('archive.restoredSome', { smart_count: notice.count })}
            </Alert>
          )}
        </ToastAboveBar>
      )}
    </>
  )
}

function ArchivedRow({
  board,
  selection
}: {
  board: BoardSummary
  selection: Selection
}): ReactElement {
  const { t } = useI18n()
  const name = useBoardName()(board)
  const subtitle = useBoardSubtitle(board)
  const cover = useBoardBackground(board)
  const picked = selection.has(board.id)
  return (
    <ShelfBoardRow
      label={name}
      selected={picked}
      select={
        isArchivable(board) ? (
          <ShelfSelect
            label={t('archive.select', { name })}
            checked={picked}
            onToggle={() => {
              selection.toggle(board.id)
            }}
          />
        ) : (
          <span />
        )
      }
      icon={<BoardIcon name={name} icon={board.icon} cover={cover} size={32} />}
      title={
        <Link
          component={RouterLink}
          to={`/boards/${board.id}`}
          color="inherit"
          underline="none"
        >
          {name}
        </Link>
      }
      subtitle={subtitle}
      when={
        <Typography variant="body2" color="textSecondary" noWrap>
          {board.openTasks === 0
            ? t('boards.noOpenTasks')
            : t('boards.openTasks', { smart_count: board.openTasks })}
        </Typography>
      }
    />
  )
}
