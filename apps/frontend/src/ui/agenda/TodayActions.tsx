import { CalendarToday } from '@linagora/twake-icons'
import { ToggleButton, useAlert } from '@linagora/twake-mui'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ReactElement } from 'react'

import type { AgendaTask } from '@/application/boards'
import { reschedule } from '@/application/reschedule'
import { isEditable } from '@/domain/board'
import { Icon } from '@/ds/Icon'
import { ChipToggleGroup } from '@/ds/PageHeader'
import { TonalButton } from '@/ds/SettingsTable'
import { useBoardsApi } from '@/ui/boards/BoardsApiProvider'
import { useI18n } from '@/ui/i18n/useI18n'
import { useRefreshLists } from '@/ui/queries/agenda'
import { useBoards } from '@/ui/queries/boards'
import { keys } from '@/ui/queries/keys'
import { useSession } from '@/ui/session/SessionGate'

export const ASSIGNMENTS = ['all', 'mine', 'unassigned'] as const
export type Assignment = (typeof ASSIGNMENTS)[number]

// The session knows the person by their address, as do the board members.
export function useAssignment(): (
  assignment: Assignment
) => (task: AgendaTask) => boolean {
  const email = useSession().user.email?.toLowerCase()
  return assignment => task =>
    assignment === 'mine'
      ? task.assignees.some(person => person.email.toLowerCase() === email)
      : assignment === 'unassigned'
        ? task.assignees.length === 0
        : true
}

export function AssignmentToggle({
  value,
  onChange
}: {
  value: Assignment
  onChange: (assignment: Assignment) => void
}): ReactElement {
  const { t } = useI18n()
  return (
    <ChipToggleGroup
      exclusive
      size="small"
      value={value}
      aria-label={t('agenda.assignedTo')}
      onChange={(_event, next: Assignment | null) => {
        if (next) onChange(next)
      }}
    >
      {ASSIGNMENTS.map(each => (
        <ToggleButton key={each} value={each}>
          {t(`agenda.assignment.${each}`)}
        </ToggleButton>
      ))}
    </ChipToggleGroup>
  )
}

export function useMovable(): (task: AgendaTask) => boolean {
  const boards = useBoards().data
  return task => {
    const board = boards?.find(each => each.id === task.boardId)
    return board !== undefined && isEditable(board)
  }
}

/** Moves the late tasks listed to today, those of boards the person can edit. */
export function MoveLateToToday({
  tasks,
  today
}: {
  tasks: AgendaTask[]
  today: string
}): ReactElement | null {
  const { t } = useI18n()
  const api = useBoardsApi()
  const queryClient = useQueryClient()
  const refresh = useRefreshLists()
  const { showAlert } = useAlert()
  const movable = tasks.filter(useMovable())
  const move = useMutation({
    mutationFn: async (late: AgendaTask[]) => {
      const results = await Promise.allSettled(
        late.map(task =>
          api.editTask(task.boardId, task.id, reschedule(task, today))
        )
      )
      if (results.some(result => result.status === 'rejected')) {
        throw new Error('Some late tasks were not moved')
      }
    },
    onError: () => {
      showAlert({ message: t('agenda.lateFailed'), severity: 'error' })
    },
    onSettled: (_result, _error, late) => {
      refresh()
      new Set(late.map(task => task.boardId)).forEach(boardId => {
        void queryClient.invalidateQueries({ queryKey: keys.board(boardId) })
      })
    }
  })
  if (movable.length === 0) return null
  return (
    <TonalButton
      size="small"
      startIcon={<Icon icon={CalendarToday} size={14} />}
      disabled={move.isPending}
      onClick={() => {
        move.mutate(movable)
      }}
    >
      {t('agenda.toToday')}
    </TonalButton>
  )
}
