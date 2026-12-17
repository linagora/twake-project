import { ToggleButton, useMediaQuery, useTheme } from '@linagora/twake-mui'
import { useState, type ReactElement, type ReactNode } from 'react'

import {
  CalendarBody,
  CalendarToolbar,
  CalendarTray,
  ChipList,
  DayAgenda,
  DayButton,
  DayCell,
  MonthGrid,
  WeekGrid,
  type DayMark
} from '@/ds/Calendar'
import { ListSection } from '@/ds/ListSection'
import { ListHeader, ListView } from '@/ds/ListView'
import { DropListSection, SortableList } from '@/ds/Sortable'
import { ViewToggleGroup } from '@/ds/PageHeader'
import { addDays } from '@/application/reschedule'
import type { Task } from '@/domain/board'
import {
  CalendarDrag,
  DropDayButton,
  DropDayCell,
  DropTray
} from '@/ui/boards/CalendarDrag'
import { formatDay, localToday, urgency } from '@/ui/boards/dueLabel'
import { weekStart } from '@/ui/boards/progress'
import type { CalendarPeriod } from '@/ui/boards/calendarPeriod'
import type { ListSort, SortKey } from '@/ui/boards/listSort'
import { useI18n } from '@/ui/i18n/useI18n'
import { useFirstDay } from '@/ui/settings/useGeneralSettings'

export function ListLayout({
  columns,
  row,
  sort,
  onSort
}: {
  columns: {
    key: string
    name: string
    tasks: Task[]
    /** What the heading counts, the tasks by default. */
    count?: number | string
    footer: ReactNode
    /** Where its tasks are dropped, when the list can be reordered. */
    dropId?: string | undefined
  }[]
  row: (task: Task) => ReactElement
  sort: ListSort
  onSort: (key: SortKey) => void
}): ReactElement {
  const { t } = useI18n()
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set())
  const sortable = (label: string, key: SortKey) => ({
    label,
    sort: {
      order:
        sort?.key !== key
          ? ('none' as const)
          : sort.descending
            ? ('descending' as const)
            : ('ascending' as const),
      onSort: () => {
        onSort(key)
      }
    }
  })
  const toggle = (key: string) => {
    setCollapsed(keys => {
      const next = new Set(keys)
      if (!next.delete(key)) next.add(key)
      return next
    })
  }

  return (
    <ListView>
      <ListHeader
        columns={[
          sortable(t('layout.task'), 'title'),
          { label: t('task.assignees') },
          sortable(t('layout.due'), 'due'),
          sortable(t('task.priority'), 'priority'),
          { label: t('task.labels') }
        ]}
      />
      {columns.map(column => {
        const section = {
          label: column.name,
          count: column.count ?? column.tasks.length,
          expanded: !collapsed.has(column.key),
          onToggle: () => {
            toggle(column.key)
          },
          footer: column.footer
        }
        // A folded section still takes the tasks dropped on its title.
        return column.dropId === undefined ? (
          <ListSection key={column.key} {...section}>
            {column.tasks.map(task => row(task))}
          </ListSection>
        ) : (
          <DropListSection key={column.key} id={column.dropId} {...section}>
            <SortableList ids={column.tasks.map(task => task.id)}>
              {column.tasks.map(task => row(task))}
            </SortableList>
          </DropListSection>
        )
      })}
    </ListView>
  )
}

// The weeks covering a month.
function monthGrid(month: string, firstDay: number): string[] {
  const days: string[] = []
  for (
    let day = weekStart(`${month}-01`, firstDay);
    day.slice(0, 7) <= month || days.length % 7 !== 0;
  ) {
    days.push(day)
    day = addDays(day, 1)
  }
  return days
}

const shiftMonth = (month: string, amount: number) => {
  const date = new Date(`${month}-01T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() + amount)
  return date.toISOString().slice(0, 7)
}

const PERIODS = ['month', 'week'] as const

const markOf = (task: Task): DayMark => {
  if (task.completedAt || task.canceledAt) return 'done'
  const tone = urgency(task)
  return tone === 'error' ? 'late' : tone === 'warning' ? 'today' : 'open'
}

// In a month, phones get a grid of day buttons with the picked day's tasks
// below it, since seven columns leave no room for titles.
/**
 * With `onAdd`, each day and the tray of tasks without a date add one. With
 * `onMove`, a task dropped on a day or on the tray gets that day, or none.
 * `item` shows a task, with its time where the day has room for it; `row`,
 * when given, shows one in the day listed under a narrow month.
 */
export function CalendarLayout({
  tasks,
  item,
  row,
  period,
  onPeriod,
  onAdd,
  onMove,
  filtered = false
}: {
  tasks: Task[]
  /** A filter hides some tasks, so an empty tray does not mean all are dated. */
  filtered?: boolean
  item: (task: Task, showTime: boolean) => ReactElement
  row?: ((task: Task) => ReactElement) | undefined
  period: CalendarPeriod
  onPeriod: (period: CalendarPeriod) => void
  onAdd?: ((dueDate: string | null) => void) | undefined
  onMove?: ((task: Task, day: string | null) => void) | undefined
}): ReactElement {
  const { t, lang } = useI18n()
  const theme = useTheme()
  const compact = useMediaQuery(theme.breakpoints.down('md'))
  const today = localToday()
  const firstDay = useFirstDay()
  // One day the month and the week are both taken from, so switching period
  // stays where the reader was.
  const [shown, setShown] = useState(today)
  const month = shown.slice(0, 7)
  const week = weekStart(shown, firstDay)
  const [picked, setPicked] = useState(today)
  const [trayOpen, setTrayOpen] = useState<boolean | null>(null)
  const undated = tasks.filter(task => task.dueDate === null)
  // Tasks without a time come first, as a whole day's do in a calendar.
  const dueOn = (day: string) =>
    tasks
      .filter(task => task.dueDate === day)
      .sort((a, b) => (a.dueTime ?? '').localeCompare(b.dueTime ?? ''))
  const show = (day: string) => {
    setShown(day)
    setPicked(day)
  }
  const dayLabel = (day: string) =>
    day === today
      ? t('layout.todayDate', { date: formatDay(day, lang) })
      : formatDay(day, lang)
  const addOn = (day: string) =>
    onAdd && {
      label: t('layout.addOn', { date: formatDay(day, lang) }),
      onAdd: () => {
        onAdd(day)
      }
    }
  const weekDays = Array.from({ length: 7 }, (_, index) => addDays(week, index))
  const title =
    period === 'week'
      ? new Intl.DateTimeFormat(lang, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          timeZone: 'UTC'
        }).formatRange(
          new Date(`${week}T00:00:00Z`),
          new Date(`${addDays(week, 6)}T00:00:00Z`)
        )
      : new Intl.DateTimeFormat(lang, {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC'
        }).format(new Date(`${month}-01T00:00:00Z`))
  const weekdayFormat = new Intl.DateTimeFormat(lang, {
    weekday: 'short',
    timeZone: 'UTC'
  })
  const weekdayName = (day: string) =>
    weekdayFormat.format(new Date(`${day}T00:00:00Z`))
  const weekdays = monthGrid('2024-01', firstDay).slice(0, 7).map(weekdayName)
  const step = (amount: number) => {
    setShown(
      period === 'week'
        ? addDays(shown, 7 * amount)
        : `${shiftMonth(month, amount)}-01`
    )
  }
  const Tray = onMove ? DropTray : CalendarTray
  const Cell = onMove ? DropDayCell : DayCell
  const Button = onMove ? DropDayButton : DayButton

  const calendar = (
    <>
      <CalendarToolbar
        centred
        title={title}
        previousLabel={t(
          period === 'week' ? 'layout.previousWeek' : 'layout.previousMonth'
        )}
        nextLabel={t(
          period === 'week' ? 'layout.nextWeek' : 'layout.nextMonth'
        )}
        todayLabel={t('layout.today')}
        onPrevious={() => {
          step(-1)
        }}
        onNext={() => {
          step(1)
        }}
        onToday={() => {
          show(today)
        }}
        actions={
          <ViewToggleGroup
            exclusive
            size="small"
            value={period}
            aria-label={t('layout.period')}
            onChange={(_event, next: CalendarPeriod | null) => {
              if (next) onPeriod(next)
            }}
          >
            {PERIODS.map(each => (
              <ToggleButton key={each} value={each}>
                {t(`layout.${each}`)}
              </ToggleButton>
            ))}
          </ViewToggleGroup>
        }
      />
      <CalendarBody
        aside={
          (undated.length > 0 || onAdd) && (
            <Tray
              label={t('layout.noDate')}
              count={undated.length}
              empty={filtered ? undefined : t('layout.allDated')}
              expanded={trayOpen ?? !compact}
              onToggle={() => {
                setTrayOpen(!(trayOpen ?? !compact))
              }}
              add={
                onAdd && {
                  label: t('layout.addUndated'),
                  onAdd: () => {
                    onAdd(null)
                  }
                }
              }
            >
              {undated.map(task => item(task, false))}
            </Tray>
          )
        }
      >
        {period === 'week' ? (
          <WeekGrid>
            {weekDays.map(day => (
              <Cell
                key={day}
                day={day}
                label={dayLabel(day)}
                number={Number(day.slice(8))}
                outside={false}
                today={day === today}
                add={addOn(day)}
                weekday={weekdayName(day)}
              >
                <ChipList>{dueOn(day).map(task => item(task, true))}</ChipList>
              </Cell>
            ))}
          </WeekGrid>
        ) : (
          <MonthGrid weekdays={weekdays} bare={compact}>
            {monthGrid(month, firstDay).map(day =>
              compact ? (
                <Button
                  key={day}
                  day={day}
                  label={dayLabel(day)}
                  number={Number(day.slice(8))}
                  outside={!day.startsWith(month)}
                  today={day === today}
                  selected={day === picked}
                  marks={dueOn(day).map(markOf)}
                  onSelect={() => {
                    setPicked(day)
                  }}
                />
              ) : (
                <Cell
                  key={day}
                  day={day}
                  label={dayLabel(day)}
                  number={Number(day.slice(8))}
                  outside={!day.startsWith(month)}
                  today={day === today}
                  add={addOn(day)}
                >
                  <ChipList>
                    {dueOn(day).map(task => item(task, false))}
                  </ChipList>
                </Cell>
              )
            )}
          </MonthGrid>
        )}
        {compact && period === 'month' && (
          <DayAgenda
            rows={row !== undefined}
            label={new Intl.DateTimeFormat(lang, {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              timeZone: 'UTC'
            }).format(new Date(`${picked}T00:00:00Z`))}
            note={[
              ...(picked === today ? [t('layout.today')] : []),
              t('layout.dayTasks', { smart_count: dueOn(picked).length })
            ].join(' · ')}
            empty={t('layout.nothingDue')}
            add={addOn(picked)}
          >
            {dueOn(picked).map(task => (row ? row(task) : item(task, true)))}
          </DayAgenda>
        )}
      </CalendarBody>
    </>
  )
  return onMove ? (
    <CalendarDrag tasks={tasks} onMove={onMove} onShow={show}>
      {calendar}
    </CalendarDrag>
  ) : (
    calendar
  )
}
