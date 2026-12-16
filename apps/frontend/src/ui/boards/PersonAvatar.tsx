import { Avatar, getInitials } from '@linagora/twake-mui'
import type { ComponentProps, ReactElement } from 'react'

import { hueOf } from '@/ds/Columns'
import { HIGH_CONTRAST_AVATAR, useContrast } from '@/ds/contrast'
import { displayName } from '@/domain/person'

// The solid colours of the approved designs, one per person by their email.
const COLORS = [
  '#f5a623',
  '#ff7a87',
  '#8bc34a',
  '#9c6ade',
  '#00bfa5',
  '#e67a52',
  '#5c9ce6',
  '#26a6c4'
] as const

export function PersonAvatar({
  email,
  name = null,
  avatar = null,
  label,
  size = 24
}: {
  email: string
  name?: string | null
  avatar?: string | null | undefined
  label?: string
  size?: ComponentProps<typeof Avatar>['size']
}): ReactElement {
  const { high } = useContrast()
  return (
    <Avatar
      size={size}
      {...(avatar && { src: avatar })}
      color={
        high
          ? HIGH_CONTRAST_AVATAR
          : (COLORS[hueOf(email) % COLORS.length] ?? COLORS[0])
      }
      {...(label
        ? { role: 'img', 'aria-label': label }
        : { 'aria-hidden': true })}
    >
      {getInitials(displayName({ email, name }), email)}
    </Avatar>
  )
}
