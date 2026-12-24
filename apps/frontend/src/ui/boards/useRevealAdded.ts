import { useEffect, useState } from 'react'

import type { Task } from '@/domain/board'

/**
 * Takes the id of a task added from the foot of a column, and scrolls the
 * column to it once the board shows it.
 */
export function useRevealAdded(tasks: Task[]): (taskId: string) => void {
  const [added, setAdded] = useState<string | null>(null)
  const key = tasks.find(task => task.id === added)?.key
  useEffect(() => {
    if (key === undefined) return
    document
      .querySelector(`[data-task="${CSS.escape(key)}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [key])
  return setAdded
}
