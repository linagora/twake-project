import { use, useRef, type ReactElement, type ReactNode } from 'react'

import { Columns } from '@/ds/Columns'
import { ScrollHostContext } from '@/ds/CrumbBar'
import { ROOM_TO_BOTTOM, useRoomToBottom } from '@/ds/useRoomToBottom'

/**
 * Columns down to the bottom of the page: one with more cards than fit
 * scrolls them under its header, and the page stays still. An embed, which
 * grows with its content, shows them whole.
 */
export function FillingColumns({
  children
}: {
  children: ReactNode
}): ReactElement {
  const ref = useRef<HTMLDivElement>(null)
  const inPage = use(ScrollHostContext) !== null
  useRoomToBottom(ref)
  return (
    <Columns
      ref={ref}
      height={inPage ? `var(${ROOM_TO_BOTTOM}, auto)` : undefined}
    >
      {children}
    </Columns>
  )
}
