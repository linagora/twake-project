import { CalendarToday, ListMin, MosaicMin, Stats } from '@linagora/twake-icons'
import { ToggleButton, Tooltip } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { GanttIcon } from '@/ds/GanttIcon'
import { Icon } from '@/ds/Icon'
import { IconMenuItem } from '@/ds/IconMenuItem'
import { Menu, MenuHeading } from '@/ds/Menu'
import { ViewToggleGroup } from '@/ds/PageHeader'
import { LAYOUTS, type Board, type Layout } from '@/domain/board'
import { useSetLayout } from '@/ui/queries/boards'
import { useI18n } from '@/ui/i18n/useI18n'

export const LAYOUT_ICONS = {
  board: MosaicMin,
  list: ListMin,
  gantt: GanttIcon,
  calendar: CalendarToday,
  progress: Stats
} as const

function usePickLayout(board: Board): (layout: Layout) => void {
  const setLayout = useSetLayout(board.id)
  return layout => {
    setLayout.mutate({ layout, everyone: false })
  }
}

export function LayoutSwitch({ board }: { board: Board }): ReactElement {
  return (
    <LayoutToggle
      layouts={LAYOUTS}
      value={board.layout}
      onChange={usePickLayout(board)}
    />
  )
}

/** A phone's pick of the layouts, from its board menu. */
export function LayoutMenu({
  board,
  anchor,
  onClose
}: {
  board: Board
  anchor: HTMLElement | null
  onClose: () => void
}): ReactElement {
  const { t } = useI18n()
  const pick = usePickLayout(board)
  return (
    <Menu
      heading={<MenuHeading title={t('layout.title')} />}
      anchorEl={anchor}
      open={anchor !== null}
      onClose={onClose}
    >
      {LAYOUTS.map(layout => (
        <IconMenuItem
          key={layout}
          icon={LAYOUT_ICONS[layout]}
          selected={layout === board.layout}
          onClick={() => {
            onClose()
            pick(layout)
          }}
        >
          {t(`layout.${layout}`)}
        </IconMenuItem>
      ))}
    </Menu>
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
