import {
  Box,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography,
  type Theme
} from '@linagora/twake-mui'
import { useId, type ReactElement, type ReactNode } from 'react'

import { CRUMB_BAR } from '@/ds/CrumbBar'
import { Icon, type IconProps } from '@/ds/Icon'
import { DIALOG_FIELD } from '@/ds/LabeledField'

// primary.light is a pale blue in both schemes, too bright behind a dark page.
export const tonal = (theme: Theme) => ({
  bgcolor: theme.vars.palette.primary.light,
  ...theme.applyStyles('dark', {
    bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.2)
  })
})

export const pill = (theme: Theme) => ({
  ...tonal(theme),
  height: 32,
  px: 1.5,
  borderRadius: '100px',
  fontSize: 13,
  fontWeight: 500
})

export function SettingsSection({
  title,
  hint,
  aside,
  children
}: {
  title: string
  hint: string
  /** At the right of the title: a status or the section's main action. */
  aside?: ReactNode
  children: ReactNode
}): ReactElement {
  const headingId = useId()
  return (
    <Box
      component="section"
      aria-labelledby={headingId}
      sx={{ maxWidth: 760, minWidth: 0 }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: 2,
          rowGap: 1,
          mb: 2
        }}
      >
        <Box sx={{ flex: '1 1 16rem', minWidth: 0 }}>
          <Typography
            id={headingId}
            component="h2"
            sx={{ fontSize: 16, fontWeight: 500 }}
          >
            {title}
          </Typography>
          <Typography
            variant="body2"
            color="textSecondary"
            component="p"
            sx={{ mt: 0.5, fontSize: { xs: 13, sm: 14 } }}
          >
            {hint}
          </Typography>
        </Box>
        {aside}
      </Box>
      {children}
    </Box>
  )
}

/** The settings page, flush with its title in the strip above. */
export function SettingsPage({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <Box component="main" sx={{ px: CRUMB_BAR.px, pt: 1, pb: 4 }}>
      {children}
    </Box>
  )
}

/** The settings pages as a row of pills, one shown at a time. */
export function SettingsTabs<T extends string>({
  label,
  value,
  tabs,
  onChange,
  idOf,
  panelId
}: {
  label: string
  value: T
  tabs: { id: T; icon: IconProps['icon']; label: string }[]
  onChange: (id: T) => void
  idOf: (id: T) => string
  panelId: string
}): ReactElement {
  return (
    <Tabs
      segmented
      value={value}
      aria-label={label}
      onChange={(_event, next: T) => {
        onChange(next)
      }}
      sx={{
        display: { xs: 'flex', sm: 'inline-flex' },
        maxWidth: '100%',
        mb: 3,
        p: 0.5,
        minHeight: 44,
        '& .MuiTabs-flexContainer': { gap: 0.5 },
        // twake-mui squeezes the tabs to equal widths on a phone, which
        // crushes the icon of the longer label. A row too wide for the
        // screen shortens its labels rather than scroll, as scrolling clips
        // the shadow of the chosen tab.
        '&& .MuiTab-root': {
          minWidth: 0,
          minHeight: 36,
          height: 36,
          px: { xs: 0.75, sm: 2.25 },
          flexBasis: 'auto',
          flexGrow: { xs: 1, sm: 0 },
          gap: { xs: 0.75, sm: 1 },
          color: 'text.primary',
          fontSize: 14,
          fontWeight: 500,
          letterSpacing: 0
        },
        '& .MuiTab-icon': { flexShrink: 0, m: 0 },
        // The phone design greys the tabs not chosen.
        '&& .MuiTab-root:not(.Mui-selected)': {
          color: { xs: 'text.secondary', sm: 'text.primary' },
          fontWeight: { xs: 400, sm: 500 }
        },
        '&& .MuiTab-root.Mui-selected': { color: 'primary.main' }
      }}
    >
      {tabs.map(tab => (
        <Tab
          key={tab.id}
          value={tab.id}
          icon={<Icon icon={tab.icon} size={16} />}
          iconPosition="start"
          label={
            <Typography component="span" variant="inherit" noWrap>
              {tab.label}
            </Typography>
          }
          id={idOf(tab.id)}
          aria-controls={panelId}
        />
      ))}
    </Tabs>
  )
}

const SWITCH_CELL = {
  width: { xs: 56, sm: 96 },
  pl: 1,
  pr: { xs: 0, sm: 1 }
} as const

/** Events in rows, each with a switch per column. */
export function SwitchTable({
  columns,
  children
}: {
  /** The heading of the events, then one per column of switches. */
  columns: [string, ...string[]]
  children: ReactNode
}): ReactElement {
  const [first, ...rest] = columns
  return (
    <Table
      size="small"
      sx={theme => ({
        // twake-mui grids a table with grey cells and outlines.
        '& thead, & th, & td': { bgcolor: 'transparent', outline: 0 },
        // A long column name wraps rather than widen the table on a phone.
        '&& th': {
          borderBottom: 1,
          borderColor: 'divider',
          overflowWrap: 'anywhere'
        },
        '& td': { borderBottom: 0, py: 1.5 },
        '& th': {
          typography: 'caption',
          fontWeight: 500,
          color: 'text.secondary',
          py: 1
        },
        // On a phone the events sit flush with the section's title, a divider
        // between each; a wider screen frames them in a card under a grey head.
        '& th:first-of-type, & td:first-of-type': { pl: { xs: 0, sm: 2 } },
        '& tbody tr + tr td': { borderTop: 1, borderColor: 'divider' },
        [theme.breakpoints.up('sm')]: {
          borderCollapse: 'separate',
          border: 1,
          borderColor: 'divider',
          borderRadius: '12px',
          overflow: 'hidden',
          '&& thead': {
            bgcolor: 'background.default',
            ...theme.applyStyles('dark', {
              bgcolor: 'rgba(255,255,255,.072)'
            })
          },
          // sx emits a breakpoint before the plain keys, hence `&&`.
          '&& th': { height: 44, py: 0, fontSize: 13 },
          '&& td': { height: 64, py: 0 }
        }
      })}
    >
      <TableHead>
        <TableRow>
          <TableCell>{first}</TableCell>
          {rest.map(column => (
            <TableCell key={column} align="center" sx={SWITCH_CELL}>
              {column}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>{children}</TableBody>
    </Table>
  )
}

export function SwitchRow({
  icon,
  label,
  hint,
  switches
}: {
  icon: IconProps['icon']
  label: string
  hint: string
  switches: { key: string; control: ReactNode }[]
}): ReactElement {
  return (
    <TableRow>
      <TableCell>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1.5, sm: '14px' }
          }}
        >
          <Box
            sx={theme => ({
              display: 'flex',
              flex: 'none',
              color: 'text.secondary',
              [theme.breakpoints.up('sm')]: {
                width: 32,
                height: 32,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 2,
                bgcolor: 'background.default',
                '& svg': { width: 16, height: 16 },
                ...theme.applyStyles('dark', {
                  bgcolor: 'rgba(255,255,255,.072)'
                })
              }
            })}
          >
            <Icon icon={icon} size={20} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" color="textPrimary">
              {label}
            </Typography>
            <Typography variant="caption" color="textSecondary" component="p">
              {hint}
            </Typography>
          </Box>
        </Box>
      </TableCell>
      {switches.map(each => (
        <TableCell key={each.key} align="center" sx={SWITCH_CELL}>
          {each.control}
        </TableCell>
      ))}
    </TableRow>
  )
}

/** A titled setting under a section, its control at the right. */
export function SettingsLine({
  title,
  hint,
  control,
  divided = false
}: {
  title: string
  hint: string
  /** The control, given the id of the title that names it. */
  control: (titleId: string) => ReactNode
  /** Between dividers, right under the section's title. */
  divided?: boolean
}): ReactElement {
  const titleId = useId()
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: 3,
        rowGap: 1.5,
        ...(divided
          ? { py: 2, borderTop: 1, borderBottom: 1, borderColor: 'divider' }
          : { mt: 3 }),
        // A select keeps its width whichever choice it shows, 44 px high.
        '& .MuiInputBase-root': { width: { xs: '100%', sm: 280 } },
        ...DIALOG_FIELD
      }}
    >
      <Box sx={{ flex: '1 1 16rem', minWidth: 0 }}>
        <Typography
          id={titleId}
          component="h3"
          sx={{ fontSize: divided ? 14 : 16, fontWeight: 500 }}
        >
          {title}
        </Typography>
        <Typography color="textSecondary" component="p" sx={{ fontSize: 13 }}>
          {hint}
        </Typography>
      </Box>
      {control(titleId)}
    </Box>
  )
}
