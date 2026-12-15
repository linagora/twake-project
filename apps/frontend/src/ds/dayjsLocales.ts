import dayjs from 'dayjs'
import 'dayjs/locale/de'
import 'dayjs/locale/es'
import 'dayjs/locale/fr'
import 'dayjs/locale/it'
import 'dayjs/locale/ru'
import 'dayjs/locale/vi'
import localeData from 'dayjs/plugin/localeData'
import updateLocale from 'dayjs/plugin/updateLocale'

dayjs.extend(localeData)
dayjs.extend(updateLocale)

// Weeks start on Monday whatever the language, for the calendars and the
// date pickers alike.
for (const name of Object.keys(dayjs.Ls)) {
  dayjs.updateLocale(name, { weekStart: 1 })
}
