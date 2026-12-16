import { Restore, Trash } from '@linagora/twake-icons'
import { Alert, Button, IconButton, Link, Tooltip } from '@linagora/twake-mui'
import { useId, useState, type ReactElement } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'

import type { HiddenTask } from '@/application/boards'
import { BoardIcon } from '@/ds/BoardIcon'
import { LabelChip } from '@/ds/Columns'
import { ConfirmDialog } from '@/ds/ConfirmDialog'
import { EmptyState, ListSkeleton } from '@/ds/EmptyState'
import { Icon } from '@/ds/Icon'
import { SpreadActions } from '@/ds/PageHeader'
import { PageMain, useNarrowScreen } from '@/ds/PhoneShell'
import {
  ShelfHeader,
  ShelfHeading,
  ShelfList,
  ShelfRow,
  ShelfSelect,
  ShelfWhen
} from '@/ds/ShelfList'
import { Toast } from '@/ds/Toast'
import { isAdmin, isEditable, type BoardSummary } from '@/domain/board'
import { listBoards } from '@/domain/boardList'
import { ago, daysLeft } from '@/ui/boards/Archive'
import { useBoardBackground } from '@/ui/boards/Backgrounds'
import { BinActions, PickedItems } from '@/ui/boards/BinActions'
import { BinnedBoards } from '@/ui/boards/BinnedBoards'
import { useBoardName } from '@/ui/boards/BoardsScreen'
import { PageCrumbs, useBoardsOrigin } from '@/ui/boards/Crumbs'
import { momentFormat } from '@/ui/boards/dueLabel'
import { useBoardSelection, type Selection } from '@/ui/boards/Selection'
import { Assignees, PriorityChip } from '@/ui/boards/TaskFacts'
import {
  useBinnedBoards,
  useBoardChange,
  useBoards,
  useTrashes,
  type BinItems
} from '@/ui/queries/boards'
import { useI18n } from '@/ui/i18n/useI18n'
import { useDocumentTitle } from '@/ui/useDocumentTitle'

interface Restored {
  boardId: string
  task: HiddenTask
  failed: boolean
}

interface BoardBin {
  board: BoardSummary
  tasks: HiddenTask[]
}

// Without `pick`, each board's whole trash, tasks trashed since it loaded too;
// with it, only the tasks picked, even when they are all the ones shown.
function itemsOf(
  boards: string[],
  trashes: BoardBin[],
  pick?: (task: HiddenTask) => boolean
): BinItems {
  return {
    boards,
    tasks: trashes.flatMap(({ board, tasks }) => {
      const taskIds = (pick ? tasks.filter(pick) : tasks).map(task => task.id)
      return taskIds.length > 0
        ? [{ boardId: board.id, taskIds, all: pick === undefined }]
        : []
    })
  }
}

/** The deleted boards, and the trash of every board the person can restore tasks on. */
export function BinScreen(): ReactElement {
  const { t } = useI18n()
  const navigate = useNavigate()
  const boardName = useBoardName()
  const boards = useBoards()
  const boardsOrigin = useBoardsOrigin()
  const title = t('bin.title')
  useDocumentTitle(title)
  const restorable = listBoards((boards.data ?? []).filter(isEditable))
  const trashes = useTrashes(restorable.map(board => board.id))
  const [restored, setRestored] = useState<Restored | null>(null)
  const filled: BoardBin[] = restorable.flatMap((board, index) => {
    const tasks = trashes[index]?.data ?? []
    return tasks.length > 0 ? [{ board, tasks }] : []
  })
  const binned = useBinnedBoards()
  const binnedBoards = binned.data ?? []
  const binnedIds = binnedBoards.map(board => board.id)
  const selection = useBoardSelection([
    binnedIds,
    ...filled.map(({ tasks }) => tasks.map(task => task.id))
  ])
  const pending =
    boards.isPending ||
    binned.isPending ||
    trashes.some(trash => trash.isPending)
  const failed =
    boards.isError || binned.isError || trashes.some(trash => trash.isError)
  // Only a board's admins delete its tasks for good.
  const purgeable = filled.filter(({ board }) => isAdmin(board.role))
  const narrow = useNarrowScreen()
  const actions = (
    <BinActions
      everything={itemsOf(binnedIds, filled)}
      purgeable={itemsOf(binnedIds, purgeable)}
    />
  )

  return (
    <PageMain>
      {/* A phone's Bin is titled alone, reached from the menu drawer. */}
      <PageCrumbs
        origin={
          narrow ? { icon: Trash, label: title, to: '/bin' } : boardsOrigin
        }
        current={narrow ? undefined : title}
        heading
        subtitle={t('archive.retention')}
        actions={narrow ? <SpreadActions>{actions}</SpreadActions> : actions}
      />
      {failed && (
        <Alert severity="error" className="u-mb-1">
          {t('archive.loadFailed')}
        </Alert>
      )}
      {pending && <ListSkeleton label={t('app.loading')} />}
      {!pending &&
        !failed &&
        filled.length === 0 &&
        binnedBoards.length === 0 && (
          <EmptyState
            icon={Trash}
            illustrated
            title={t('bin.empty')}
            text={t('bin.emptyHint')}
          />
        )}
      <PickedItems
        selection={selection}
        picked={itemsOf(binnedIds.filter(selection.has), filled, task =>
          selection.has(task.id)
        )}
        purgeable={selection.ids.every(
          id =>
            binnedIds.includes(id) ||
            purgeable.some(({ tasks }) => tasks.some(task => task.id === id))
        )}
      />
      <BinnedBoards boards={binnedBoards} selection={selection} />
      {filled.map(({ board, tasks }) => (
        <BoardTrash
          key={board.id}
          board={board}
          name={boardName(board)}
          tasks={tasks}
          selection={selection}
          onRestored={(task, failed) => {
            setRestored({ boardId: board.id, task, failed })
          }}
        />
      ))}
      {restored && (
        <Toast
          key={restored.task.id}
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
              aria-label={t('archive.restored', { key: restored.task.key })}
              action={
                <Button
                  variant="text"
                  size="small"
                  onClick={() => {
                    void navigate(
                      `/boards/${restored.boardId}?task=${restored.task.key}`
                    )
                  }}
                >
                  {t('archive.openTask')}
                </Button>
              }
            >
              {t('archive.restored', { key: restored.task.key })}
            </Alert>
          )}
        </Toast>
      )}
    </PageMain>
  )
}

function BoardTrash({
  board,
  name,
  tasks,
  selection,
  onRestored
}: {
  board: BoardSummary
  name: string
  tasks: HiddenTask[]
  selection: Selection
  onRestored: (task: HiddenTask, failed: boolean) => void
}): ReactElement {
  const { t } = useI18n()
  const headingId = useId()
  const cover = useBoardBackground(board)
  const purgeable = isAdmin(board.role)
  return (
    <section aria-labelledby={headingId} className="u-mb-2">
      <ShelfHeading id={headingId}>
        <BoardIcon name={name} icon={board.icon} cover={cover} size={20} />
        <Link
          component={RouterLink}
          to={`/boards/${board.id}/trash`}
          color="inherit"
          underline="hover"
        >
          {name}
        </Link>
      </ShelfHeading>
      <ShelfHeader
        selectable
        columns={[
          t('layout.task'),
          t('task.assignees'),
          t('task.priority'),
          t('task.labels'),
          t('archive.deletedOn')
        ]}
      />
      <ShelfList label={name}>
        {tasks.map(task => (
          <BinTask
            key={task.id}
            boardId={board.id}
            task={task}
            purgeable={purgeable}
            selection={selection}
            onRestored={failed => {
              onRestored(task, failed)
            }}
          />
        ))}
      </ShelfList>
    </section>
  )
}

function BinTask({
  boardId,
  task,
  purgeable,
  selection,
  onRestored
}: {
  boardId: string
  task: HiddenTask
  purgeable: boolean
  selection: Selection
  onRestored: (failed: boolean) => void
}): ReactElement {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const restore = useBoardChange(boardId, api =>
    api.restoreTask(boardId, task.id)
  )
  const [purging, setPurging] = useState(false)
  const purge = useBoardChange(boardId, api =>
    api.deleteForGood(boardId, task.id)
  )
  const left = daysLeft(task.at)

  return (
    <>
      <ShelfRow
        label={`${task.key} ${task.title}`}
        selected={selection.has(task.id)}
        select={
          <ShelfSelect
            label={t('bulk.select', { key: task.key })}
            checked={selection.has(task.id)}
            onToggle={() => {
              selection.toggle(task.id)
            }}
          />
        }
        taskKey={task.key}
        title={
          <Link
            component="button"
            variant="body2"
            color="inherit"
            underline="none"
            className="u-ta-left"
            onClick={() => {
              void navigate(`/boards/${boardId}/trash?task=${task.key}`)
            }}
          >
            {task.title}
          </Link>
        }
        people={
          task.assignees.length > 0 && <Assignees people={task.assignees} />
        }
        priority={
          task.priority !== null && <PriorityChip priority={task.priority} />
        }
        labels={task.labels.map(label => (
          <LabelChip key={label.id} name={label.name} color={label.color} />
        ))}
        when={
          <ShelfWhen
            date={momentFormat(lang).format(new Date(task.at))}
            ago={ago(task.at, lang)}
            note={t('archive.daysLeft', { smart_count: left })}
            tone={left <= 3 ? 'error' : left <= 7 ? 'warning' : 'textSecondary'}
          />
        }
        action={
          <>
            <Button
              variant="text"
              size="small"
              startIcon={<Icon icon={Restore} />}
              disabled={restore.isPending}
              aria-label={t('archive.restoreTask', { key: task.key })}
              onClick={() => {
                // Not mutate's callbacks, which the row's unmounting drops.
                restore.mutateAsync(undefined).then(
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
            {purgeable && (
              <Tooltip title={t('archive.deleteForGood')}>
                <IconButton
                  size="small"
                  aria-label={t('archive.deleteForGoodTask', { key: task.key })}
                  onClick={() => {
                    purge.reset()
                    setPurging(true)
                  }}
                >
                  <Icon icon={Trash} />
                </IconButton>
              </Tooltip>
            )}
          </>
        }
      />
      {purging && (
        <ConfirmDialog
          labels={{
            title: t('archive.deleteForGoodTitle', { key: task.key }),
            text: t('archive.deleteForGoodText'),
            cancel: t('archive.cancel'),
            confirm: t('archive.deleteForGood')
          }}
          pending={purge.isPending}
          error={purge.isError && t('archive.purgeFailed')}
          onCancel={() => {
            setPurging(false)
          }}
          onConfirm={() => {
            purge.mutate(undefined, {
              onSuccess: () => {
                setPurging(false)
              }
            })
          }}
        />
      )}
    </>
  )
}
