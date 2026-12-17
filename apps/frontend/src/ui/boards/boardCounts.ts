import type { BoardSummary } from '@/domain/board'
import { useI18n } from '@/ui/i18n/useI18n'

/** What a board card says of its tasks: open, for you, late, done. */
export function useBoardCounts(
  board: BoardSummary,
  fresh = false
): {
  meta: string
  forYou: string | undefined
  late: string | undefined
  done: number
} {
  const { t } = useI18n()
  return {
    meta:
      fresh && board.sharedBy
        ? t('boards.sharedBy', {
            name: board.sharedBy.name ?? board.sharedBy.email
          })
        : board.openTasks === 0
          ? t('boards.noOpenTasks')
          : t('boards.openTasks', { smart_count: board.openTasks }),
    forYou:
      board.myOpenTasks > 0 && !board.archived
        ? t('boards.forYou', { smart_count: board.myOpenTasks })
        : undefined,
    late:
      board.lateTasks > 0 && !board.archived
        ? t('boards.lateTasks', { smart_count: board.lateTasks })
        : undefined,
    done:
      board.totalTasks > 0
        ? Math.round((100 * board.doneTasks) / board.totalTasks)
        : 0
  }
}
