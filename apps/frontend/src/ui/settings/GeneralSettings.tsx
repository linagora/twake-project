import { MenuItem, Select, useAlert } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { FIRST_DAYS } from '@/application/boards'
import { SettingsLine, SettingsSection } from '@/ds/SettingsSection'
import { useI18n } from '@/ui/i18n/useI18n'
import {
  useFirstDay,
  useKeepGeneralSettings
} from '@/ui/settings/useGeneralSettings'

// 2026-11-01 was a Sunday: the day `day` of that week.
const weekdayName = (lang: string, day: number): string => {
  const name = new Intl.DateTimeFormat(lang, { weekday: 'long' }).format(
    new Date(2026, 10, 1 + day)
  )
  return name.charAt(0).toLocaleUpperCase(lang) + name.slice(1)
}

export function GeneralSettings(): ReactElement {
  const { t, lang } = useI18n()
  const firstDay = useFirstDay()
  const keep = useKeepGeneralSettings()
  const { showAlert } = useAlert()

  return (
    <SettingsSection
      title={t('settings.calendar')}
      hint={t('settings.calendarHint')}
    >
      <SettingsLine
        divided
        title={t('settings.firstDay')}
        hint={t('settings.firstDayHint')}
        control={titleId => (
          <Select
            size="small"
            value={firstDay}
            labelId={titleId}
            onChange={event => {
              const day = FIRST_DAYS.find(each => each === event.target.value)
              if (day === undefined) return
              keep.mutate(
                { firstDay: day },
                {
                  onError: () => {
                    showAlert({
                      message: t('notificationSettings.saveFailed'),
                      severity: 'error'
                    })
                  }
                }
              )
            }}
          >
            {FIRST_DAYS.map(day => (
              <MenuItem key={day} value={day}>
                {weekdayName(lang, day)}
              </MenuItem>
            ))}
          </Select>
        )}
      />
    </SettingsSection>
  )
}
