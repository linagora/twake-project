import { Link } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import type { AgendaTask } from '@/application/boards'
import { DueList, DueRow } from '@/ds/DueList'
import { useStoredChoice } from '@/ui/agenda/AgendaScreen'
import { AgendaTaskPanel, useAgendaPanels } from '@/ui/agenda/AgendaTaskPanel'
import { useBoardName } from '@/ui/boards/BoardsScreen'
import { shortDay } from '@/ui/boards/dueLabel'
import { Assignees, DueChip, PriorityChip } from '@/ui/boards/TaskFacts'
import { useI18n } from '@/ui/i18n/useI18n'
import { useAgenda } from '@/ui/queries/agenda'

/** The person's late tasks and those due today, above the boards. */
export function DueTasks({ narrow }: { narrow: boolean }): ReactElement | null {
  const { t, lang } = useI18n()
  const agenda = useAgenda('today')
  const [shown, setShown] = useStoredChoice('twake-tasks:due-shown', [
    'open',
    'folded'
  ])
  const folded = shown === 'folded'
  const tasks = agenda.data?.tasks ?? []
  const panels = useAgendaPanels(tasks)
  const [first] = tasks
  if (!agenda.data || !first) return null
  const { today } = agenda.data
  const late = tasks.filter(
    task => task.dueDate !== null && task.dueDate < today
  ).length
  const groups = [
    { name: t('agenda.overdue'), count: late, late: true },
    { name: t('agenda.today'), count: tasks.length - late, late: false }
  ].filter(group => group.count > 0)
  return (
    <DueList
      summary={groups
        .map(group => `${group.name} ${String(group.count)}`)
        .join(', ')}
      groups={groups.map(group => ({
        ...group,
        label:
          group.late || narrow
            ? group.name
            : `${group.name} · ${shortDay(today, lang)}`
      }))}
      folded={folded}
      onFold={fold => {
        setShown(fold ? 'folded' : 'open')
      }}
      preview={
        narrow
          ? undefined
          : tasks.length > 1
            ? t('boards.dueMore', {
                title: first.title,
                smart_count: tasks.length - 1
              })
            : first.title
      }
      narrow={narrow}
    >
      {tasks.map(task => (
        <Row
          key={task.id}
          task={task}
          narrow={narrow}
          open={panels.isOpen(task.key)}
          onShow={panels.show}
        />
      ))}
    </DueList>
  )
}

function Row({
  task,
  narrow,
  open,
  onShow
}: {
  task: AgendaTask
  narrow: boolean
  open: boolean
  onShow: (key: string) => void
}): ReactElement {
  const boardName = useBoardName()
  return (
    <DueRow
      label={`${task.key} ${task.title}`}
      title={
        <>
          <Link
            component="button"
            variant="body2"
            color="inherit"
            underline="hover"
            onClick={() => {
              onShow(task.key)
            }}
          >
            {task.title}
          </Link>
          {open && <AgendaTaskPanel task={task} />}
        </>
      }
      taskKey={task.key}
      boardName={boardName({ id: task.boardId, name: task.boardName })}
      priority={
        task.priority !== null && <PriorityChip priority={task.priority} />
      }
      due={<DueChip task={task} todayWord />}
      people={
        task.assignees.length > 0 && <Assignees people={task.assignees} />
      }
      narrow={narrow}
    />
  )
}
