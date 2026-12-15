import { useEffect, useState } from 'react'

// Watches the element's size, not its top: only right for an element that
// fills the rest of its column, so resizes whenever what sits above it does.
export function useOffsetTop(): [
  number,
  (element: HTMLElement | null) => void
] {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [top, setTop] = useState(0)
  useEffect(() => {
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      setTop(element.offsetTop)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [element])
  return [top, setElement]
}
