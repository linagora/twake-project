import { useColorScheme } from '@linagora/twake-mui'
import { useEffect, type ReactElement, type ReactNode } from 'react'

import { PickersProvider } from '@/ds/Pickers'
import { followZone } from '@/ui/boards/dueLabel'
import { I18nProvider } from '@/ui/i18n/I18nProvider'
import { resolveLanguage } from '@/ui/i18n/languages'
import { useI18n } from '@/ui/i18n/useI18n'
import {
  useFirstDay,
  useGeneralSettings
} from '@/ui/settings/useGeneralSettings'
import { useSettings } from '@/ui/settings/useSettings'

/**
 * Shows the app in the person's Twake Workplace language, theme and timezone,
 * falling back to the browser's for any they never chose. Weeks start on the
 * day they picked in Tasks.
 */
export function FollowSettings({
  children
}: {
  children: ReactNode
}): ReactElement | null {
  const { lang: browserLang } = useI18n()
  const { setMode } = useColorScheme()
  const { data, isPending } = useSettings()
  const general = useGeneralSettings()
  const firstDay = useFirstDay()

  const theme = data?.theme
  useEffect(() => {
    if (theme) setMode(theme === 'auto' ? 'system' : theme)
  }, [theme, setMode])

  if (isPending || general.isPending) return null
  followZone(data?.timezone ?? null)
  const lang = resolveLanguage([data?.language, browserLang])
  return (
    <I18nProvider lang={lang}>
      <PickersProvider lang={lang} firstDay={firstDay}>
        {children}
      </PickersProvider>
    </I18nProvider>
  )
}
