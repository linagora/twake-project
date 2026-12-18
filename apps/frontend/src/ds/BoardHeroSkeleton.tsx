import { Skeleton, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

import { BoardHero } from '@/ds/BoardHero'

const pill = (width: number | { xs: number; sm: number }, height = 40) => (
  <Skeleton
    variant="rounded"
    height={height}
    sx={{ width, borderRadius: 100 }}
  />
)

/**
 * A board's header while the board loads, as tall as once loaded, so that the
 * columns do not move.
 */
export function BoardHeroSkeleton({
  title,
  share,
  numbers,
  phone = false
}: {
  /** Omitted when not known yet, for a placeholder. */
  title?: ReactNode
  /** Whether a Share button will lead the buttons. */
  share: boolean
  /** Whether the board will show numbers: not when it has no tasks. */
  numbers: boolean
  /** As the loaded header's, which leaves all but its title to its menu. */
  phone?: boolean
}): ReactElement {
  return (
    <BoardHero
      phone={phone}
      picture={null}
      title={title ?? <Skeleton width={240} sx={{ typography: 'h3' }} />}
      numbers={
        !phone &&
        numbers && (
          <Typography variant="body2">
            <Skeleton width={280} sx={{ maxWidth: '100%' }} />
          </Typography>
        )
      }
      people={!phone && pill(120, 32)}
      share={!phone && share && pill({ xs: 40, sm: 118 })}
      filter={!phone && pill(200, 32)}
      views={null}
      menu={null}
    />
  )
}
