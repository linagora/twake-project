import { Avatar, Tooltip } from '@linagora/twake-mui'
import { CalendarToday, Flag, Lock, Warning } from '@linagora/twake-icons'
import type { ReactElement } from 'react'

import { AvatarStack, MetaChip } from '@/ds/Columns'
import { useContrast } from '@/ds/contrast'
import { Icon } from '@/ds/Icon'
import type { Person, Priority, Task } from '@/domain/board'
import { displayName } from '@/domain/person'
import { dueLabel, localToday, shortDay, urgency } from '@/ui/boards/dueLabel'
import { PersonAvatar } from '@/ui/boards/PersonAvatar'
import { useI18n } from '@/ui/i18n/useI18n'

const PRIORITY_TONE = {
  1: 'error',
  2: 'warning',
  3: 'success',
  4: 'muted'
} as const

export function PriorityChip({
  priority,
  field = false
}: {
  priority: Priority
  /** In a task's field row, a size up. */
  field?: boolean
}): ReactElement {
  const { t } = useI18n()
  return (
    <MetaChip
      icon={<Icon icon={Flag} />}
      tone={PRIORITY_TONE[priority]}
      strong
      field={field}
      label={t('board.priorityLabel', { level: priority })}
    >
      {t('board.priority', { level: priority })}
    </MetaChip>
  )
}

export function DueChip({
  task,
  todayWord = false
}: {
  task: Task
  /** Says "Today" in place of today's date. */
  todayWord?: boolean
}): ReactElement | null {
  const { t, lang } = useI18n()
  const { high } = useContrast()
  const due = dueLabel(task, lang)
  if (!task.dueDate || !due) return null
  const tone = urgency(task)
  const finished = task.completedAt !== null || task.canceledAt !== null
  const day =
    todayWord && task.dueDate === localToday()
      ? t('agenda.today')
      : shortDay(task.dueDate, lang)
  // High contrast says it in words, not by the red alone
  const spelled = high && tone === 'error'
  return (
    <MetaChip
      icon={<Icon icon={spelled ? Warning : CalendarToday} />}
      tone={tone !== 'neutral' ? tone : finished ? 'muted' : 'plain'}
      date
      label={
        tone === 'error'
          ? t('board.overdue', { date: due })
          : t('board.due', { date: due })
      }
    >
      {spelled ? t('board.overdue', { date: day }) : day}
    </MetaChip>
  )
}

export function BlockedChip({ task }: { task: Task }): ReactElement {
  const { t } = useI18n()
  const tip = t('dependencies.blockedTip', {
    tasks: task.blockers
      .map(blocker =>
        blocker ? `${blocker.key} ${blocker.title}` : t('dependencies.hidden')
      )
      .join(', ')
  })
  return (
    <Tooltip title={tip}>
      <span>
        <MetaChip icon={<Icon icon={Lock} />} tone="error" strong label={tip}>
          {t('dependencies.blocked')}
        </MetaChip>
      </span>
    </Tooltip>
  )
}

export function Assignees({
  people,
  compact = false
}: {
  people: Person[]
  /** Kept small on a phone too, as in a timeline bar. */
  compact?: boolean
}): ReactElement {
  const { t } = useI18n()
  const shown = people.length > 3 ? 2 : 3
  const hidden = people.length - shown
  return (
    <AvatarStack compact={compact}>
      {people.slice(0, shown).map(person => (
        <PersonAvatar
          key={person.userId}
          email={person.email}
          name={person.name}
          avatar={person.avatar}
          label={t('board.assignee', { name: displayName(person) })}
        />
      ))}
      {hidden > 0 && (
        <Avatar
          size={24}
          color="none"
          data-count=""
          role="img"
          aria-label={t('board.moreAssignees', { smart_count: hidden })}
        >
          {`+${String(hidden)}`}
        </Avatar>
      )}
    </AvatarStack>
  )
}
