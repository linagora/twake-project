import { CheckList, Comment } from '@linagora/twake-icons'
import { Link } from '@linagora/twake-mui'
import type { ComponentProps, ReactElement } from 'react'

import { LabelChip, MetaChip } from '@/ds/Columns'
import { Icon } from '@/ds/Icon'
import { ListRow } from '@/ds/ListView'
import { usePhoneScreen } from '@/ds/PhoneShell'
import { SortableListRow } from '@/ds/Sortable'
import { isDone, type Board, type Task } from '@/domain/board'
import { shows, type FieldDisplays } from '@/domain/fields'
import { useKeySelect, usePickByClick } from '@/ui/boards/Selection'
import {
  Assignees,
  BlockedChip,
  DueChip,
  PriorityChip
} from '@/ui/boards/TaskFacts'
import { useI18n } from '@/ui/i18n/useI18n'
import { useSubtasks } from '@/ui/queries/boards'
import { useNewTaskHighlight } from '@/ui/shell/NewTaskHighlight'

// Sortable where the list can be reordered, as the cards of a board.
function Row({
  sortable,
  id,
  description,
  ...props
}: ComponentProps<typeof ListRow> & {
  sortable: boolean
  id: string
  description: string
}): ReactElement {
  return sortable ? (
    <SortableListRow id={id} description={description} {...props} />
  ) : (
    <ListRow {...props} />
  )
}

export function TaskListRow({
  board,
  task,
  onOpen,
  sortable = false
}: {
  /** A field the board hides leaves its cell empty. */
  board: Board
  task: Task
  onOpen: (key: string) => void
  /** Dragged to another place of the list, as a card on a board. */
  sortable?: boolean
}): ReactElement {
  const { t } = useI18n()
  const newTask = useNewTaskHighlight(task.key)
  const select = useKeySelect(task)
  const pickByClick = usePickByClick(task)
  const done = isDone(task, board.sections)
  const shown = (field: keyof FieldDisplays) =>
    shows(board.fields[field], 'detail')
  const subtasks = useSubtasks(board.id, task.id)
  const subtasksDone = subtasks.filter(each => each.completedAt !== null).length
  const blocked = shown('dependencies') && !done && task.blockers.length > 0
  const phone = usePhoneScreen()

  return (
    <Row
      sortable={sortable}
      phone={phone}
      id={task.id}
      description={t('drag.card')}
      label={`${task.key} ${task.title}`}
      highlighted={newTask.isNew}
      taskKey={task.key}
      select={select}
      done={done}
      badge={
        (blocked || subtasks.length > 0 || task.commentCount > 0) && (
          <>
            {blocked && <BlockedChip task={task} />}
            {subtasks.length > 0 && (
              <MetaChip
                icon={<Icon icon={CheckList} />}
                tone={subtasksDone === subtasks.length ? 'success' : 'neutral'}
                label={t('board.subtaskProgress', {
                  done: subtasksDone,
                  total: subtasks.length
                })}
              >
                {`${String(subtasksDone)}/${String(subtasks.length)}`}
              </MetaChip>
            )}
            {task.commentCount > 0 && (
              <MetaChip
                icon={<Icon icon={Comment} />}
                label={t('board.comments', { smart_count: task.commentCount })}
              >
                {task.commentCount}
              </MetaChip>
            )}
          </>
        )
      }
      title={
        <Link
          component="button"
          variant="body2"
          color="inherit"
          underline="none"
          className="u-ta-left"
          onClick={event => {
            if (pickByClick(event)) return
            newTask.clear()
            onOpen(task.key)
          }}
        >
          {task.title}
        </Link>
      }
      people={
        shown('assignees') && task.assignees.length > 0 ? (
          <Assignees people={task.assignees} />
        ) : undefined
      }
      nobody={shown('assignees') ? t('board.unassigned') : undefined}
      due={shown('dates') && <DueChip task={task} />}
      priority={
        shown('priority') &&
        task.priority !== null && <PriorityChip priority={task.priority} />
      }
      labels={(shown('labels') ? task.labels : []).map(label => ({
        key: label.id,
        name: label.name,
        chip: <LabelChip name={label.name} color={label.color} />
      }))}
      moreLabels={(count, names) =>
        t('board.moreLabels', { smart_count: count, names })
      }
    />
  )
}
