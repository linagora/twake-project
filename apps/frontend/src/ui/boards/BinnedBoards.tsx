import { Restore, Trash } from '@linagora/twake-icons'
import {
  Alert,
  Button,
  IconButton,
  Tooltip,
  useMediaQuery,
  useTheme
} from '@linagora/twake-mui'
import { useId, useState, type ReactElement } from 'react'
import { useNavigate } from 'react-router'

import { BoardIcon, ICON } from '@/ds/BoardIcon'
import { ConfirmDialog } from '@/ds/ConfirmDialog'
import { Icon } from '@/ds/Icon'
import {
  ShelfBoardRow,
  ShelfHeading,
  ShelfList,
  ShelfSelect,
  ShelfWhen
} from '@/ds/ShelfList'
import { Toast } from '@/ds/Toast'
import type { BinnedBoard } from '@/domain/board'
import { ago } from '@/ui/boards/Archive'
import { useBoardBackground } from '@/ui/boards/Backgrounds'
import { useProjectName } from '@/ui/boards/BoardsScreen'
import { momentFormat } from '@/ui/boards/dueLabel'
import type { Selection } from '@/ui/boards/Selection'
import { useBinChange } from '@/ui/queries/boards'
import { useI18n } from '@/ui/i18n/useI18n'

interface Restored {
  board: BinnedBoard
  failed: boolean
}

/** The deleted boards, which stay in the Bin until an admin deletes them for good. */
export function BinnedBoards({
  boards,
  selection
}: {
  boards: BinnedBoard[]
  selection: Selection
}): ReactElement {
  const { t } = useI18n()
  const navigate = useNavigate()
  const headingId = useId()
  const [restored, setRestored] = useState<Restored | null>(null)

  return (
    <>
      {boards.length > 0 && (
        <section aria-labelledby={headingId} className="u-mb-2">
          <ShelfHeading id={headingId}>{t('bin.deletedBoards')}</ShelfHeading>
          <ShelfList label={t('bin.deletedBoards')}>
            {boards.map(board => (
              <BinnedBoardRow
                key={board.id}
                board={board}
                selection={selection}
                onRestored={failed => {
                  setRestored({ board, failed })
                }}
              />
            ))}
          </ShelfList>
        </section>
      )}
      {restored && (
        <Toast
          key={restored.board.id}
          open
          autoHideDuration={restored.failed ? null : 6000}
          onClose={(_, reason) => {
            if (reason !== 'clickaway') setRestored(null)
          }}
        >
          {restored.failed ? (
            <Alert
              severity="error"
              onClose={() => {
                setRestored(null)
              }}
            >
              {t('archive.failed')}
            </Alert>
          ) : (
            <Alert
              severity="success"
              role="status"
              aria-label={t('bin.boardRestored', { name: restored.board.name })}
              action={
                <Button
                  variant="text"
                  size="small"
                  onClick={() => {
                    void navigate(`/boards/${restored.board.id}`)
                  }}
                >
                  {t('archive.openTask')}
                </Button>
              }
            >
              {t('bin.boardRestored', { name: restored.board.name })}
            </Alert>
          )}
        </Toast>
      )}
    </>
  )
}

function BinnedBoardRow({
  board,
  selection,
  onRestored
}: {
  board: BinnedBoard
  selection: Selection
  onRestored: (failed: boolean) => void
}): ReactElement {
  const { t, lang } = useI18n()
  const projectName = useProjectName()(board.project)
  // A picture an admin sent is served only while the board is out of the Bin.
  const cover = useBoardBackground(board, board.background !== 'custom')
  const restore = useBinChange('restore')
  const purge = useBinChange('purge')
  const [purging, setPurging] = useState(false)
  const only = { boards: [board.id], tasks: [] }
  const card = useMediaQuery(useTheme().breakpoints.down('md'), {
    noSsr: true
  })

  return (
    <ShelfBoardRow
      label={board.name}
      selected={selection.has(board.id)}
      select={
        <ShelfSelect
          label={t('bin.select', { name: board.name })}
          checked={selection.has(board.id)}
          onToggle={() => {
            selection.toggle(board.id)
          }}
        />
      }
      icon={
        <BoardIcon
          name={board.name}
          icon={board.icon}
          cover={cover}
          size={card ? ICON.width : 32}
        />
      }
      title={board.name}
      subtitle={projectName === board.name ? undefined : projectName}
      when={
        <ShelfWhen
          date={momentFormat(lang).format(new Date(board.deletedAt))}
          ago={t('bin.deletedAgo', { ago: ago(board.deletedAt, lang) })}
        />
      }
      action={
        <>
          <Button
            variant="text"
            size="small"
            startIcon={<Icon icon={Restore} />}
            disabled={restore.isPending || restore.isSuccess}
            aria-label={t('bin.restoreBoard', { name: board.name })}
            onClick={() => {
              // Not mutate's callbacks, which the row's unmounting drops.
              restore.mutateAsync(only).then(
                () => {
                  onRestored(false)
                },
                () => {
                  onRestored(true)
                }
              )
            }}
          >
            {t('archive.restore')}
          </Button>
          <Tooltip title={t('archive.deleteForGood')}>
            <IconButton
              size="small"
              aria-label={t('bin.deleteBoardForGood', { name: board.name })}
              onClick={() => {
                purge.reset()
                setPurging(true)
              }}
            >
              <Icon icon={Trash} />
            </IconButton>
          </Tooltip>
          {purging && (
            <ConfirmDialog
              icon={Trash}
              labels={{
                title: t('bin.deleteBoardForGoodTitle', { name: board.name }),
                text: t('bin.deleteBoardForGoodText'),
                cancel: t('archive.cancel'),
                confirm: t('archive.deleteForGood')
              }}
              pending={purge.isPending || purge.isSuccess}
              error={purge.isError && t('archive.failed')}
              onCancel={() => {
                setPurging(false)
              }}
              onConfirm={() => {
                purge.mutate(only)
              }}
            />
          )}
        </>
      }
    />
  )
}
