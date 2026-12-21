import type { ReactElement } from 'react'
import { useSearchParams } from 'react-router'

import { OpenCardMark } from '@/ds/OpenCardMark'

export function OpenCard(): ReactElement | null {
  const [params] = useSearchParams()
  return <OpenCardMark taskKey={params.get('task')} />
}
