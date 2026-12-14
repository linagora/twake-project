import { useEffect, useState } from 'react'

export function useScrollbarWidth(host: HTMLElement | null): number {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!host || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      setWidth(host.offsetWidth - host.clientWidth)
    })
    observer.observe(host)
    return () => {
      observer.disconnect()
    }
  }, [host])
  return width
}
