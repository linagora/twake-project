import { Tooltip } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { useNarrowScreen } from '@/ds/PhoneShell'
import type { BoardSummary } from '@/domain/board'
import { PeopleAvatars } from '@/ui/boards/MembersDialog'
import { useI18n } from '@/ui/i18n/useI18n'

export function BoardMembers({
  board
}: {
  board: BoardSummary
}): ReactElement | null {
  const { t } = useI18n()
  const narrow = useNarrowScreen()
  if (board.memberCount === 0) return null
  const label = t('members.count', { smart_count: board.memberCount })
  return (
    <Tooltip title={label}>
      <div role="img" aria-label={label} className="u-flex">
        <PeopleAvatars
          members={board.members}
          total={board.memberCount}
          size={narrow ? 28 : 20}
          named={false}
        />
      </div>
    </Tooltip>
  )
}
