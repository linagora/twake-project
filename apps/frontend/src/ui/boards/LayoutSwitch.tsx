import { CalendarToday, ListMin, MosaicMin, Stats } from '@linagora/twake-icons'
import { ToggleButton, Tooltip } from '@linagora/twake-mui'
import { useState, type ReactElement } from 'react'

import { GanttIcon } from '@/ds/GanttIcon'
import { Icon } from '@/ds/Icon'
import { IconMenuItem } from '@/ds/IconMenuItem'
import { Menu } from '@/ds/Menu'
import { ViewMenuButton, ViewToggleGroup } from '@/ds/PageHeader'
import { LAYOUTS, type Board, type Layout } from '@/domain/board'
import { useSetLayout } from '@/ui/queries/boards'
import { useI18n } from '@/ui/i18n/useI18n'

const LAYOUT_ICONS = {
  board: MosaicMin,
  list: ListMin,
  gantt: GanttIcon,
  calendar: CalendarToday,
  progress: Stats
} as const

export function LayoutSwitch({
  board,
  phone = false
}: {
  board: Board
  /** A phone's menu of the layouts, named, in place of the icon toggle. */
  phone?: boolean
}): ReactElement {
  const setLayout = useSetLayout(board.id)
  const pick = (layout: Layout) => {
    setLayout.mutate({ layout, everyone: false })
  }
  return phone ? (
    <LayoutMenu value={board.layout} onChange={pick} />
  ) : (
    <LayoutToggle layouts={LAYOUTS} value={board.layout} onChange={pick} />
  )
}

function LayoutMenu({
  value,
  onChange
}: {
  value: Layout
  onChange: (layout: Layout) => void
}): ReactElement {
  const { t } = useI18n()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  return (
    <>
      <ViewMenuButton
        icon={<Icon icon={LAYOUT_ICONS[value]} size={16} />}
        label={t('layout.title')}
        open={anchor !== null}
        onOpen={setAnchor}
      >
        {t(`layout.${value}`)}
      </ViewMenuButton>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => {
          setAnchor(null)
        }}
      >
        {LAYOUTS.map(layout => (
          <IconMenuItem
            key={layout}
            icon={LAYOUT_ICONS[layout]}
            selected={layout === value}
            onClick={() => {
              setAnchor(null)
              onChange(layout)
            }}
          >
            {t(`layout.${layout}`)}
          </IconMenuItem>
        ))}
      </Menu>
    </>
  )
}

export function LayoutToggle<L extends Layout>({
  layouts,
  value,
  onChange
}: {
  layouts: readonly L[]
  value: L
  onChange: (layout: L) => void
}): ReactElement {
  const { t } = useI18n()
  return (
    <ViewToggleGroup
      exclusive
      size="small"
      value={value}
      aria-label={t('layout.title')}
      onChange={(_event, layout: L | null) => {
        if (layout) onChange(layout)
      }}
    >
      {layouts.map(layout => (
        <Tooltip key={layout} disableInteractive title={t(`layout.${layout}`)}>
          <ToggleButton value={layout} aria-label={t(`layout.${layout}`)}>
            <Icon icon={LAYOUT_ICONS[layout]} size={16} />
          </ToggleButton>
        </Tooltip>
      ))}
    </ViewToggleGroup>
  )
}
