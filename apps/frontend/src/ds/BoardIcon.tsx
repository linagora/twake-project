import { Avatar, Box, Skeleton } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { hueOf } from '@/ds/Columns'
import { HIGH_CONTRAST_AVATAR, useContrast } from '@/ds/contrast'
import { backdropOf } from '@/ds/Pictures'

// The solid tile colours of the approved designs, one per board by its name;
// the inbox is grey.
const COLORS = [
  '#7e57c2',
  '#ff7a87',
  '#00bfa5',
  '#5c9ce6',
  '#8bc34a',
  '#e67a52',
  '#ffb300',
  '#26a6c4',
  '#9c6ade',
  '#46a2ff'
] as const
const INBOX_COLOR = '#AAACAE'

export const ICON = {
  width: 36,
  height: 36,
  borderRadius: '10px',
  flexShrink: 0
}

/**
 * A board's emoji, else its picture or color, or for a board without, its
 * initials on a color of the Twake avatars picked from its name.
 */
export function BoardIcon({
  name,
  icon = null,
  cover,
  inbox = false,
  size = ICON.width
}: {
  name: string
  icon?: string | null
  cover: string | null
  inbox?: boolean
  size?: number
}): ReactElement {
  const { high } = useContrast()
  const box =
    size === ICON.width
      ? ICON
      : {
          ...ICON,
          width: size,
          height: size,
          borderRadius: `${String(size / 4)}px`
        }
  if (icon) {
    return (
      <Box
        data-testid="board-icon"
        aria-hidden
        sx={{
          ...box,
          display: 'grid',
          placeItems: 'center',
          fontSize: Math.round(size * 0.55),
          bgcolor: 'action.hover'
        }}
      >
        {icon}
      </Box>
    )
  }
  if (cover) {
    return (
      <Box
        data-testid="board-icon"
        aria-hidden
        sx={{ ...box, ...backdropOf(cover) }}
      />
    )
  }
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase()
  return (
    <Avatar
      data-testid="board-icon"
      aria-hidden
      variant="rounded"
      size={size}
      color={
        high
          ? HIGH_CONTRAST_AVATAR
          : inbox
            ? INBOX_COLOR
            : (COLORS[hueOf(name) % COLORS.length] ?? INBOX_COLOR)
      }
      sx={{
        ...box,
        // 13px at full size, and still legible beside a heading.
        fontSize: Math.max(9, Math.round(size * 0.36)),
        fontWeight: 500
      }}
    >
      {initials}
    </Avatar>
  )
}

export function BoardIconSkeleton(): ReactElement {
  return <Skeleton variant="rounded" sx={ICON} />
}
