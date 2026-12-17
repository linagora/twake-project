import { Left } from '@linagora/twake-icons'
import {
  IconButton,
  Tooltip,
  useMediaQuery,
  useTheme
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'

import { BoardIcon, BoardIconSkeleton } from '@/ds/BoardIcon'
import { Icon } from '@/ds/Icon'
import { PhoneTitle } from '@/ds/PhoneTitle'
import type { Board, BoardSummary } from '@/domain/board'
import { useBoardBackground } from '@/ui/boards/Backgrounds'
import { useBoardName, useBoardSubtitle } from '@/ui/boards/BoardsScreen'
import type { Origin } from '@/ui/boards/Crumbs'
import { useI18n } from '@/ui/i18n/useI18n'

type TitledBoard = Board | BoardSummary

/**
 * Whether the board header takes a phone's layout: one with a breadcrumb, or
 * in an embed, which goes back through its host.
 */
export function usePhoneBoardLayout(back: boolean, embed: boolean): boolean {
  return useMediaQuery(useTheme().breakpoints.down('sm')) && (back || embed)
}

export function PhoneBoardTitle({
  board,
  origin,
  title,
  renaming
}: {
  /** Null while the board's name is not known yet. */
  board: TitledBoard | null
  /** None in an embed, whose host goes back. */
  origin: Origin | undefined
  title: ReactNode
  renaming: boolean
}): ReactElement {
  const { t } = useI18n()
  const back = origin && (
    <Tooltip title={origin.label}>
      <IconButton
        component={RouterLink}
        to={origin.to}
        relative={origin.relative ? 'path' : 'route'}
        size="small"
        color="inherit"
        aria-label={origin.label}
      >
        <Icon icon={Left} />
      </IconButton>
    </Tooltip>
  )
  return board ? (
    <KnownTitle
      board={board}
      back={back}
      title={title}
      heading={!renaming}
      label={t('page.breadcrumb')}
    />
  ) : (
    <PhoneTitle
      label={t('page.breadcrumb')}
      back={back}
      icon={<BoardIconSkeleton />}
      title={title}
      heading
    />
  )
}

function KnownTitle({
  board,
  back,
  title,
  heading,
  label
}: {
  board: TitledBoard
  back: ReactNode
  title: ReactNode
  heading: boolean
  label: string
}): ReactElement {
  return (
    <PhoneTitle
      label={label}
      back={back}
      icon={
        <BoardIcon
          name={useBoardName()(board)}
          icon={board.icon}
          cover={useBoardBackground(board)}
          inbox={board.inbox}
        />
      }
      title={title}
      subtitle={useBoardSubtitle(board)}
      heading={heading}
    />
  )
}
