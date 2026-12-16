import { vi, type Mock } from 'vitest'

import type { FeedbackWidget, Reporting } from '@/application/reporting'

export interface FakeReporting extends Reporting {
  reportCrash: Mock<Reporting['reportCrash']>
  open: Mock<FeedbackWidget['open']>
  setColorScheme: Mock<FeedbackWidget['setColorScheme']>
}

export function fakeReporting({
  feedback = true
}: { feedback?: boolean } = {}): FakeReporting {
  const open = vi.fn<FeedbackWidget['open']>()
  const setColorScheme = vi.fn<FeedbackWidget['setColorScheme']>()
  return {
    reportCrash: vi.fn<Reporting['reportCrash']>(),
    reportApiMismatch: vi.fn<Reporting['reportApiMismatch']>(),
    feedback: feedback ? { open, setColorScheme } : null,
    open,
    setColorScheme
  }
}
