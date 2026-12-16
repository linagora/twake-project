import { getFeedbackLabels } from '@linagora/twake-feedback'
import { useColorScheme } from '@linagora/twake-mui'
import { useEffect } from 'react'

import { useI18n } from '@/ui/i18n/useI18n'
import { useReporting } from '@/ui/reporting/ReportingProvider'

/**
 * Opens the feedback form in the language and theme of the app, or null when
 * feedback is off. The shell offers it in its menus, never on an embedded view.
 */
export function useFeedback(): (() => void) | null {
  const { feedback } = useReporting()
  const { lang } = useI18n()
  const { colorScheme = 'system' } = useColorScheme()

  useEffect(() => {
    feedback?.setColorScheme(colorScheme === 'contrast' ? 'light' : colorScheme)
  }, [feedback, colorScheme])

  return feedback
    ? () => {
        feedback.open(getFeedbackLabels(lang))
      }
    : null
}
