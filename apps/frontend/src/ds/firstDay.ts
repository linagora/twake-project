import { useSyncExternalStore } from 'react'

/** Monday, Sunday, Saturday, as `Date.getDay` numbers them. */
export const FIRST_DAYS = [1, 0, 6] as const

export type FirstDay = (typeof FIRST_DAYS)[number]

const KEY = 'twake-tasks:first-day'

const listeners = new Set<() => void>()

// Private browsing: the choice lasts until the page closes.
let unsaved: FirstDay | undefined

function read(): FirstDay {
  if (unsaved !== undefined) return unsaved
  try {
    const saved = localStorage.getItem(KEY)
    return FIRST_DAYS.find(day => String(day) === saved) ?? 1
  } catch {
    return 1
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export function setFirstDay(day: FirstDay): void {
  try {
    localStorage.setItem(KEY, String(day))
  } catch {
    unsaved = day
  }
  listeners.forEach(listener => {
    listener()
  })
}

/** The first day of the week, chosen on this device. */
export const useFirstDay = (): FirstDay => useSyncExternalStore(subscribe, read)
