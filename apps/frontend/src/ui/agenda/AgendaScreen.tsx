import {
  CalendarPermissions,
  CalendarToday,
  CheckCircle,
  CheckList,
  CheckSquare,
  Filter,
  Plus,
  Profile,
  WarningCircle
} from '@linagora/twake-icons'
import {
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  ToggleButton,
  Typography
} from '@linagora/twake-mui'
import { memo, useState, type ReactElement, type ReactNode } from 'react'
import { useParams } from 'react-router'

import {
  ApiError,
  type AgendaTask,
  type SearchResult
} from '@/application/boards'
import { addDays } from '@/application/reschedule'
import {
  Card,
  CardTitle,
  Column,
  Columns,
  EmptyColumn,
  LabelChip,
  Meta,
  MetaChip
} from '@/ds/Columns'
import { displayName } from '@/domain/person'
import { EditIcon } from '@/ds/EditIcon'
import { EmptyState, ListSkeleton } from '@/ds/EmptyState'
import { Highlight } from '@/ds/Highlight'
import { Icon } from '@/ds/Icon'
import { SegmentedToggleGroup, ViewToggleGroup } from '@/ds/PageHeader'
import { PageMain, useNarrowScreen } from '@/ds/PhoneShell'
import { TaskGroup, TaskRow, TaskStatusIcon } from '@/ds/TaskList'
import { StatCards } from '@/ds/StatCards'
import { TaskTable, TaskTableGroup, TaskTableRow } from '@/ds/TaskTable'
import {
  AgendaTaskPanel,
  useAgendaPanels,
  type AgendaPanels
} from '@/ui/agenda/AgendaTaskPanel'
import { useFilterBoards } from '@/ui/agenda/filterBoards'
import { QuickActions, QuickComplete } from '@/ui/agenda/QuickActions'
import { FilterForm } from '@/ui/agenda/FiltersScreen'
import {
  ASSIGNMENTS,
  AssignmentToggle,
  MoveLateToToday,
  useAssignment,
  useMovable,
  type Assignment
} from '@/ui/agenda/TodayActions'
import { useBoardName } from '@/ui/boards/BoardsScreen'
import { OriginContext, PageCrumbs, type Origin } from '@/ui/boards/Crumbs'
import { formatDay, localDay, localToday, shortDay } from '@/ui/boards/dueLabel'
import { LayoutToggle } from '@/ui/boards/LayoutSwitch'
import { weekStart } from '@/ui/boards/progress'
import { Assignees, DueChip, PriorityChip } from '@/ui/boards/TaskFacts'
import {
  UPCOMING_SPANS,
  useAgenda,
  type AgendaView,
  type UpcomingSpan
} from '@/ui/queries/agenda'
import { useFilters } from '@/ui/queries/filters'
import { useI18n } from '@/ui/i18n/useI18n'
import { useFirstDay } from '@/ui/settings/useGeneralSettings'
import { NotFoundScreen } from '@/ui/shell/Problems'
import { agendaPreset, useNewTaskParam } from '@/ui/shell/useNewTaskParam'
import { useDocumentTitle } from '@/ui/useDocumentTitle'

function useContextOf(): (task: AgendaTask) => string {
  const { t } = useI18n()
  const boardName = useBoardName()
  return task =>
    [
      task.key,
      boardName({ id: task.boardId, name: task.boardName }),
      task.parentTitle && t('agenda.subtaskOf', { title: task.parentTitle })
    ]
      .filter(Boolean)
      .join(' · ')
}

export function Group({
  label,
  tasks,
  listed = tasks,
  highlight = ''
}: {
  label: string
  tasks: (AgendaTask | SearchResult)[]
  /** The whole list, so a parent in another group holds its sub-task's panel. */
  listed?: (AgendaTask | SearchResult)[]
  highlight?: string
}): ReactElement {
  const contextOf = useContextOf()
  const panels = useAgendaPanels(listed)
  return (
    <TaskGroup label={label} count={tasks.length}>
      {tasks.map(task => (
        <AgendaRow
          key={task.id}
          task={task}
          context={contextOf(task)}
          open={panels.isOpen(task.key)}
          onShow={panels.show}
          highlight={highlight}
        />
      ))}
    </TaskGroup>
  )
}

const AgendaRow = memo(function AgendaRow({
  task,
  context,
  open,
  onShow,
  highlight
}: {
  task: AgendaTask | SearchResult
  context: string
  open: boolean
  onShow: AgendaPanels['show']
  highlight: string
}): ReactElement {
  const { t } = useI18n()
  const phone = useNarrowScreen()
  const match = 'match' in task ? task.match : null
  const comment = match?.field === 'comment' ? match : null
  // Past a phone, a search result reads as its design: plain, the match in
  // bold. A phone's design keeps the tinted matches.
  const found = highlight !== '' && !phone
  const tone = found ? 'bold' : 'mark'
  const priority = task.priority !== null && (
    <PriorityChip priority={task.priority} />
  )
  const labels = task.labels.map(label => (
    <LabelChip key={label.id} name={label.name} color={label.color} />
  ))

  return (
    <TaskRow
      label={`${task.key} ${task.title}`}
      icon={found && <TaskStatusIcon done={task.category === 'completed'} />}
      title={
        <>
          <Link
            component="button"
            variant="body2"
            className="u-ta-left"
            color={found ? 'textPrimary' : 'primary'}
            underline={found ? 'hover' : 'always'}
            onClick={() => {
              onShow(task.key, comment?.commentId)
            }}
          >
            <Highlight text={task.title} query={highlight} tone={tone} />
          </Link>
          {open && <AgendaTaskPanel task={task} />}
        </>
      }
      context={context}
      excerpt={
        comment ? (
          <>
            {t('search.match.comment', { name: displayName(comment.author) })}{' '}
            <Highlight text={comment.text} query={highlight} tone={tone} />
          </>
        ) : (
          'excerpt' in task &&
          task.excerpt && (
            <Highlight text={task.excerpt} query={highlight} tone={tone} />
          )
        )
      }
      facts={
        found ? (
          <>
            {labels}
            {priority}
            <DueChip task={task} />
          </>
        ) : (
          <>
            {priority}
            <DueChip task={task} />
            {labels}
          </>
        )
      }
      trailing={
        task.assignees.length > 0 && <Assignees people={task.assignees} />
      }
    />
  )
})

const FILTER_LAYOUTS = ['list', 'board'] as const
type FilterLayout = (typeof FILTER_LAYOUTS)[number]

// Open tasks only, so done and canceled get no column. A task outside any
// section is to do.
const OPEN_CATEGORIES = ['backlog', 'unstarted', 'started'] as const

// Remembered on this device only: the server stores neither a filter's layout
// nor the Upcoming span.
export function useStoredChoice<T extends string | number>(
  key: string,
  choices: readonly [T, ...T[]]
) {
  const [choice, setChoice] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      return choices.find(each => String(each) === saved) ?? choices[0]
    } catch {
      return choices[0]
    }
  })
  const choose = (next: T) => {
    setChoice(next)
    try {
      localStorage.setItem(key, String(next))
    } catch {
      // Private browsing: the choice lasts until the page closes.
    }
  }
  return [choice, choose] as const
}

const useFilterLayout = (filterId: string) =>
  useStoredChoice<FilterLayout>(`filter-layout:${filterId}`, FILTER_LAYOUTS)

const useUpcomingSpan = () =>
  useStoredChoice<UpcomingSpan>('twake-tasks:upcoming-days', UPCOMING_SPANS)

const useTodayAssignment = () =>
  useStoredChoice<Assignment>('twake-tasks:today-assignment', ASSIGNMENTS)

export function FilterScreen(): ReactElement {
  const { filterId = '' } = useParams()
  return <FilterView key={filterId} filterId={filterId} />
}

function FilterView({ filterId }: { filterId: string }): ReactElement {
  const { t } = useI18n()
  const filters = useFilters()
  const agenda = useAgenda({ filterId })
  const [layout, setLayout] = useFilterLayout(filterId)
  const [editing, setEditing] = useState(false)
  const filter = filters.data?.find(each => each.id === filterId)
  const status = filter?.criteria.status ?? 'open'
  const boards = useFilterBoards()
  const boardsGone =
    boards.loaded &&
    filter?.criteria.board?.every(id => boards.nameOf(id) === undefined)
  const edit = () => {
    setEditing(true)
  }
  if (agenda.error instanceof ApiError && agenda.error.status === 404) {
    return (
      <NotFoundScreen
        title={t('filters.notFound')}
        back={{ to: '/filters', label: t('filters.back') }}
      />
    )
  }
  return (
    <AgendaScreen
      view={{ filterId }}
      title={filter?.name ?? ''}
      origin={{ icon: Filter, label: t('filters.title'), to: '/filters' }}
      actions={
        <>
          {filter && (
            <Button
              variant="secondary"
              startIcon={<Icon icon={EditIcon} />}
              onClick={edit}
            >
              {t('filters.editTitle')}
            </Button>
          )}
          <LayoutToggle
            layouts={FILTER_LAYOUTS}
            value={layout}
            onChange={setLayout}
          />
        </>
      }
      form={
        filter &&
        editing && (
          <FilterForm
            filter={filter}
            onClose={() => {
              setEditing(false)
            }}
          />
        )
      }
      body={
        layout === 'board'
          ? tasks => <ByStatus tasks={tasks} status={status} />
          : status === 'done'
            ? tasks => <ByCompletion tasks={tasks} />
            : undefined
      }
      empty={
        filter &&
        boardsGone && (
          <EmptyState
            icon={Filter}
            illustrated
            title={t('filters.boardGone')}
            action={
              <Button startIcon={<Icon icon={EditIcon} />} onClick={edit}>
                {t('filters.edit', { name: filter.name })}
              </Button>
            }
          />
        )
      }
    />
  )
}

// A done task shows as completed wherever its section is.
const categoryOf = (task: AgendaTask) =>
  task.completedAt === null ? (task.category ?? 'unstarted') : 'completed'

const COLUMNS = {
  open: OPEN_CATEGORIES,
  done: ['completed'],
  any: [...OPEN_CATEGORIES, 'completed']
} as const

function ByStatus({
  tasks,
  status = 'open'
}: {
  tasks: AgendaTask[]
  status?: keyof typeof COLUMNS
}): ReactElement {
  const { t } = useI18n()
  const contextOf = useContextOf()
  const panels = useAgendaPanels(tasks)
  const columns = COLUMNS[status]
    .map(category => ({
      category,
      tasks: tasks.filter(task => categoryOf(task) === category)
    }))
    .filter(column => column.category !== 'backlog' || column.tasks.length > 0)
  return (
    <Columns>
      {columns.map(column => (
        <Column
          key={column.category}
          title={t(`section.category.${column.category}`)}
          count={column.tasks.length}
        >
          {column.tasks.map(task => (
            <FilterCard
              key={task.id}
              task={task}
              context={contextOf(task)}
              open={panels.isOpen(task.key)}
              onShow={panels.show}
            />
          ))}
          {column.tasks.length === 0 && (
            <EmptyColumn label={t('board.emptyColumn')} />
          )}
        </Column>
      ))}
    </Columns>
  )
}

const FilterCard = memo(function FilterCard({
  task,
  context,
  open,
  onShow
}: {
  task: AgendaTask
  context: string
  open: boolean
  onShow: AgendaPanels['show']
}): ReactElement {
  return (
    <Card label={`${task.key} ${task.title}`}>
      <Typography variant="caption" color="textSecondary">
        {context}
      </Typography>
      <CardTitle>
        <Link
          component="button"
          color="inherit"
          underline="none"
          className="u-ta-left"
          onClick={() => {
            onShow(task.key)
          }}
        >
          {task.title}
        </Link>
        {open && <AgendaTaskPanel task={task} />}
      </CardTitle>
      {(task.priority !== null ||
        task.dueDate !== null ||
        task.labels.length > 0 ||
        task.assignees.length > 0) && (
        <Meta>
          {task.priority !== null && <PriorityChip priority={task.priority} />}
          <DueChip task={task} />
          {task.labels.map(label => (
            <LabelChip key={label.id} name={label.name} color={label.color} />
          ))}
          {task.assignees.length > 0 && <Assignees people={task.assignees} />}
        </Meta>
      )}
    </Card>
  )
})

const AGENDA_ICONS = {
  today: CalendarToday,
  upcoming: CalendarPermissions,
  mine: Profile
} as const

export function AgendaScreen(
  props:
    | { view: 'today' | 'upcoming' | 'mine' }
    | {
        view: AgendaView
        title: string
        origin: Origin
        actions?: ReactNode
        form?: ReactNode
        body?: ((tasks: AgendaTask[]) => ReactNode) | undefined
        empty?: ReactNode
      }
): ReactElement {
  const { t } = useI18n()
  const { view } = props
  const { openNewTask } = useNewTaskParam()
  const [span, setSpan] = useUpcomingSpan()
  const agenda = useAgenda(view, span)
  const [assignment, setAssignment] = useTodayAssignment()
  const assigned = useAssignment()
  const title = 'title' in props ? props.title : t(`agenda.${props.view}`)
  // A phone creates tasks from its floating button.
  const phone = useNarrowScreen()
  const actions =
    'actions' in props ? (
      props.actions
    ) : view === 'today' ? (
      <>
        <AssignmentToggle value={assignment} onChange={setAssignment} />
        {!phone && <NewTaskButton view={view} />}
      </>
    ) : view === 'mine' ? (
      !phone && <NewTaskButton view={view} />
    ) : view === 'upcoming' ? (
      <>
        <SpanToggle value={span} onChange={setSpan} fill={phone} />
        {!phone && <NewTaskButton view={view} />}
      </>
    ) : undefined
  const form = 'form' in props ? props.form : undefined
  const body = 'body' in props ? props.body : undefined
  const origin: Origin =
    'origin' in props
      ? props.origin
      : {
          icon: AGENDA_ICONS[props.view],
          label: t(`agenda.${props.view}`),
          to: `/${props.view}`
        }
  useDocumentTitle(title || null)

  const all = agenda.data?.tasks ?? []
  const tasks = view === 'today' ? all.filter(assigned(assignment)) : all
  const empty = agenda.isSuccess && tasks.length === 0

  return (
    <OriginContext value={origin}>
      <PageMain>
        <PageCrumbs
          origin={origin}
          current={'origin' in props ? title || '…' : undefined}
          heading
          subtitle={typeof view === 'string' && t(EMPTY_AGENDA[view].scope)}
          actions={actions}
        />
        {form}
        {agenda.isError && (
          <Typography role="alert">{t('agenda.loadFailed')}</Typography>
        )}
        {agenda.isPending && <ListSkeleton label={t('app.loading')} />}
        {empty &&
          (typeof view === 'string' && all.length === 0 ? (
            <AgendaEmpty view={view} />
          ) : 'empty' in props && props.empty ? (
            props.empty
          ) : (
            <EmptyState
              icon={Filter}
              illustrated
              title={t('agenda.filterEmpty')}
            />
          ))}
        {agenda.data &&
          !empty &&
          (body ? (
            body(tasks)
          ) : view === 'mine' ? (
            <MyTasks today={agenda.data.today} tasks={tasks} />
          ) : (
            <ByDue
              today={agenda.data.today}
              tasks={tasks}
              moveLate={view === 'today'}
              onAdd={
                typeof view === 'string'
                  ? day => {
                      openNewTask({ dueDate: day })
                    }
                  : undefined
              }
            />
          ))}
      </PageMain>
    </OriginContext>
  )
}

function ByDue({
  today,
  tasks,
  moveLate,
  onAdd
}: {
  today: string
  tasks: AgendaTask[]
  moveLate: boolean
  onAdd: ((day: string) => void) | undefined
}): ReactElement {
  const byDue = useByDue()
  const movable = useMovable()
  return (
    <TaskTableList
      groups={byDue(tasks, today, !moveLate).map(group =>
        moveLate && group.tone === 'error' && group.tasks.some(movable)
          ? {
              ...group,
              action: <MoveLateToToday tasks={group.tasks} today={today} />
            }
          : group
      )}
      tasks={tasks}
      quick={false}
      onAdd={onAdd}
    />
  )
}

function NewTaskButton({
  view
}: {
  view: 'today' | 'upcoming' | 'mine'
}): ReactElement {
  const { t } = useI18n()
  const { openNewTask } = useNewTaskParam()
  return (
    <Button
      variant="secondary"
      startIcon={<Icon icon={Plus} />}
      onClick={() => {
        openNewTask(agendaPreset(view))
      }}
    >
      {t('agenda.newTask')}
    </Button>
  )
}

function SpanToggle({
  value,
  onChange,
  fill
}: {
  value: UpcomingSpan
  onChange: (span: UpcomingSpan) => void
  /** Across the page, in equal parts. */
  fill: boolean
}): ReactElement {
  const { t } = useI18n()
  const Group = fill ? SegmentedToggleGroup : ViewToggleGroup
  return (
    <Group
      exclusive
      size="small"
      value={value}
      aria-label={t('agenda.span')}
      onChange={(_event, span: UpcomingSpan | null) => {
        if (span) onChange(span)
      }}
    >
      {UPCOMING_SPANS.map(span => (
        <ToggleButton key={span} value={span}>
          {t('agenda.days', { smart_count: span })}
        </ToggleButton>
      ))}
    </Group>
  )
}

const EMPTY_AGENDA = {
  today: {
    icon: CheckCircle,
    scope: 'agenda.scope',
    title: 'agenda.todayEmpty'
  },
  upcoming: {
    icon: CheckCircle,
    scope: 'agenda.scope',
    title: 'agenda.upcomingEmpty'
  },
  mine: {
    icon: Profile,
    scope: 'agenda.mineScope',
    title: 'agenda.mineEmpty'
  }
} as const

function AgendaEmpty({
  view
}: {
  view: 'today' | 'upcoming' | 'mine'
}): ReactElement {
  const { t } = useI18n()
  const { openNewTask } = useNewTaskParam()
  const { icon, title } = EMPTY_AGENDA[view]
  return (
    <EmptyState
      icon={icon}
      illustrated
      title={t(title)}
      action={
        <Button
          startIcon={<Icon icon={Plus} />}
          onClick={() => {
            openNewTask(agendaPreset(view))
          }}
        >
          {t('newTask.open')}
        </Button>
      }
    />
  )
}

/** Done tasks, the latest completed first, under the day of their completion. */
function ByCompletion({ tasks }: { tasks: AgendaTask[] }): ReactElement {
  const { t, lang } = useI18n()
  const today = localToday()
  const dayOf = (task: AgendaTask) =>
    task.completedAt === null ? '' : localDay(new Date(task.completedAt))
  const days = [...new Set(tasks.map(dayOf))]
  return (
    <>
      {days.map(day => (
        <Group
          key={day}
          label={
            day === today
              ? t('filters.completedToday')
              : t('filters.completedOn', { day: formatDay(day, lang) })
          }
          tasks={tasks.filter(task => dayOf(task) === day)}
          listed={tasks}
        />
      ))}
    </>
  )
}

interface TableGroup {
  /** Two boards of different projects can share a name. */
  id?: string
  label: string
  /** Lighter text after the label, as a day's date after its name. */
  detail?: string
  tasks: AgendaTask[]
  tone?: 'error'
  /** The day its tasks are due on, where a task can be added. */
  day?: string
  action?: ReactNode
}

// A done task is never late: a filter of any status lists it under its day.
const isLate = (task: AgendaTask, today: string) =>
  task.completedAt === null && task.dueDate !== null && task.dueDate < today

const isOpen = (task: AgendaTask) => task.completedAt === null

function useDayLabel(): (
  day: string,
  today: string
) => { label: string; detail: string } {
  const { t, lang } = useI18n()
  return (day, today) => {
    const weekday = new Intl.DateTimeFormat(lang, {
      weekday: 'long',
      timeZone: 'UTC'
    }).format(new Date(day))
    const label =
      day === today
        ? t('agenda.today')
        : weekday.charAt(0).toLocaleUpperCase(lang) + weekday.slice(1)
    return { label, detail: `· ${shortDay(day, lang)}` }
  }
}

// Today's design draws a day's name and date alike; the others lighten the date.
function useByDue(): (
  tasks: AgendaTask[],
  today: string,
  split?: boolean
) => TableGroup[] {
  const { t } = useI18n()
  const dayLabel = useDayLabel()
  const groupOf = (day: string, today: string, split: boolean) => {
    const { label, detail } = dayLabel(day, today)
    return split ? { label, detail } : { label: `${label} ${detail}` }
  }
  return (tasks, today, split = true) => {
    const late = tasks.filter(task => isLate(task, today))
    const onTime = tasks.filter(task => !isLate(task, today))
    const days = [
      ...new Set(onTime.flatMap(task => (task.dueDate ? [task.dueDate] : [])))
    ].sort()
    const undated = tasks.filter(task => task.dueDate === null)
    return [
      ...(late.length > 0
        ? [{ label: t('agenda.overdue'), tasks: late, tone: 'error' as const }]
        : []),
      ...days.map(day => ({
        ...groupOf(day, today, split),
        tasks: onTime.filter(task => task.dueDate === day),
        // Completed tasks list past days, where no task is added.
        ...(day >= today && { day })
      })),
      ...(undated.length > 0
        ? [{ label: t('agenda.noDate'), tasks: undated }]
        : [])
    ]
  }
}

function useByBoard(): (tasks: AgendaTask[]) => TableGroup[] {
  const boardName = useBoardName()
  return tasks =>
    [...new Map(tasks.map(task => [task.boardId, task])).values()]
      .map(({ boardId, boardName: name }) => ({
        id: boardId,
        label: boardName({ id: boardId, name }),
        tasks: tasks.filter(task => task.boardId === boardId)
      }))
      .sort((one, other) => one.label.localeCompare(other.label))
}

function useByPriority(): (tasks: AgendaTask[]) => TableGroup[] {
  const { t } = useI18n()
  return tasks =>
    ([1, 2, 3, 4, null] as const)
      .map(priority => ({
        label:
          priority === null
            ? t('agenda.noPriority')
            : t('board.priorityLabel', { level: priority }),
        tasks: tasks.filter(task => task.priority === priority)
      }))
      .filter(group => group.tasks.length > 0)
}

function TaskTableList({
  groups,
  tasks,
  quick,
  onAdd
}: {
  groups: TableGroup[]
  /** The whole list, so a parent in another group holds its sub-task's panel. */
  tasks: AgendaTask[]
  quick: boolean
  onAdd?: ((day: string) => void) | undefined
}): ReactElement {
  const { t } = useI18n()
  const panels = useAgendaPanels(tasks)
  return (
    <TaskTable>
      {groups.map(group => {
        const { day } = group
        const name = [group.label, group.detail].filter(Boolean).join(' ')
        return (
          <TaskTableGroup
            key={group.id ?? name}
            label={group.label}
            detail={group.detail}
            count={group.tasks.length}
            tone={group.tone}
            action={group.action}
            add={
              day !== undefined && onAdd
                ? {
                    label: t('agenda.addOn', { day: name }),
                    onClick: () => {
                      onAdd(day)
                    }
                  }
                : undefined
            }
          >
            {group.tasks.map(task => (
              <TableRow
                key={task.id}
                task={task}
                open={panels.isOpen(task.key)}
                onShow={panels.show}
                quick={quick && isOpen(task)}
              />
            ))}
          </TaskTableGroup>
        )
      })}
    </TaskTable>
  )
}

const TableRow = memo(function TableRow({
  task,
  open,
  onShow,
  quick
}: {
  task: AgendaTask
  open: boolean
  onShow: AgendaPanels['show']
  quick: boolean
}): ReactElement {
  const { t } = useI18n()
  const boardName = useBoardName()
  return (
    <TaskTableRow
      label={`${task.key} ${task.title}`}
      done={!isOpen(task)}
      title={
        <>
          <Link
            component="button"
            variant="body1"
            color="inherit"
            underline="hover"
            className="u-ta-left"
            onClick={() => {
              onShow(task.key)
            }}
          >
            {task.title}
          </Link>
          {open && <AgendaTaskPanel task={task} />}
        </>
      }
      note={
        task.parentTitle && (
          <Typography variant="caption" color="textSecondary" noWrap>
            {t('agenda.subtaskOf', { title: task.parentTitle })}
          </Typography>
        )
      }
      labels={task.labels.map(label => (
        <LabelChip key={label.id} name={label.name} color={label.color} />
      ))}
      lead={<QuickComplete task={task} />}
      taskKey={task.key}
      board={boardName({ id: task.boardId, name: task.boardName })}
      subtasks={
        task.subtasks && (
          <MetaChip
            icon={<Icon icon={CheckList} />}
            label={t('board.subtaskProgress', task.subtasks)}
          >
            {`${String(task.subtasks.done)}/${String(task.subtasks.total)}`}
          </MetaChip>
        )
      }
      priority={
        task.priority !== null && <PriorityChip priority={task.priority} />
      }
      due={<DueChip task={task} />}
      people={
        task.assignees.length > 0 && <Assignees people={task.assignees} />
      }
      actions={quick && <QuickActions task={task} />}
    />
  )
})

const GROUPINGS = ['due', 'board', 'priority'] as const
type Grouping = (typeof GROUPINGS)[number]

const useGrouping = () =>
  useStoredChoice<Grouping>('twake-tasks:mine-group', GROUPINGS)

function MyTasks({
  today,
  tasks
}: {
  today: string
  tasks: AgendaTask[]
}): ReactElement {
  const { t } = useI18n()
  const { openNewTask } = useNewTaskParam()
  const [grouping, setGrouping] = useGrouping()
  const [showCompleted, setShowCompleted] = useState(false)
  const firstDay = useFirstDay()
  const byDue = useByDue()
  const byBoard = useByBoard()
  const byPriority = useByPriority()
  const phone = useNarrowScreen()
  const GroupingToggle = phone ? SegmentedToggleGroup : ViewToggleGroup
  const open = tasks.filter(isOpen)
  const completed = tasks.length - open.length
  const late = open.filter(task => isLate(task, today)).length
  const weekEnd = addDays(weekStart(today, firstDay), 6)
  const listed = showCompleted ? tasks : open
  const groups =
    grouping === 'board'
      ? byBoard(listed)
      : grouping === 'priority'
        ? byPriority(listed)
        : byDue(listed, today)
  return (
    <>
      <StatCards
        label={t('agenda.stats')}
        stats={[
          {
            label: t('agenda.statOpen'),
            icon: <Icon icon={CheckSquare} />,
            value: open.length - late
          },
          {
            label: t('agenda.statLate'),
            icon: <Icon icon={WarningCircle} />,
            value: late,
            tone: late > 0 ? 'error' : undefined
          },
          {
            label: t('agenda.statToday'),
            icon: <Icon icon={CalendarToday} />,
            value: open.filter(task => task.dueDate === today).length
          },
          {
            label: t('agenda.statWeek'),
            icon: <Icon icon={CalendarPermissions} />,
            value: open.filter(
              task =>
                task.dueDate !== null &&
                task.dueDate >= today &&
                task.dueDate <= weekEnd
            ).length
          }
        ]}
      />
      <div className="u-flex u-flex-wrap u-flex-items-center u-flex-justify-between u-mb-1">
        <div className={`u-flex u-flex-items-center${phone ? ' u-w-100' : ''}`}>
          <Typography
            id="mine-grouping"
            variant="caption"
            color="textSecondary"
            className="u-mr-1 u-flex-shrink-0"
          >
            {t('agenda.groupBy')}
          </Typography>
          <GroupingToggle
            exclusive
            size="small"
            value={grouping}
            aria-labelledby="mine-grouping"
            onChange={(_event, next: Grouping | null) => {
              if (next) setGrouping(next)
            }}
          >
            {GROUPINGS.map(each => (
              <ToggleButton key={each} value={each}>
                {t(`agenda.grouping.${each}`)}
              </ToggleButton>
            ))}
          </GroupingToggle>
        </div>
        <FormControlLabel
          control={
            <Checkbox
              checked={showCompleted}
              onChange={event => {
                setShowCompleted(event.target.checked)
              }}
            />
          }
          label={t('agenda.showCompleted', { count: completed })}
          slotProps={{ typography: { variant: 'body2' } }}
        />
      </div>
      {listed.length === 0 ? (
        <AgendaEmpty view="mine" />
      ) : (
        <TaskTableList
          groups={groups}
          tasks={listed}
          quick
          onAdd={day => {
            openNewTask({ dueDate: day, assignToMe: true })
          }}
        />
      )}
    </>
  )
}
