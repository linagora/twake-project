import { Box, ButtonBase } from '@linagora/twake-mui'
import type { MouseEvent, ReactElement, ReactNode } from 'react'

import { EditIcon } from '@/ds/EditIcon'
import { Icon } from '@/ds/Icon'

/** A large round picture with a pen on its edge, which opens its picker. */
export function AvatarButton({
  label,
  onClick,
  children
}: {
  label: string
  onClick: (event: MouseEvent<HTMLElement>) => void
  children: ReactNode
}): ReactElement {
  return (
    <ButtonBase
      aria-haspopup="dialog"
      aria-label={label}
      onClick={onClick}
      sx={{
        position: 'relative',
        flexShrink: 0,
        width: 72,
        height: 72,
        borderRadius: '50%',
        bgcolor: 'action.hover',
        color: 'text.secondary',
        fontSize: 32
      }}
    >
      {children}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          right: -2,
          bottom: -2,
          display: 'grid',
          placeItems: 'center',
          width: 26,
          height: 26,
          borderRadius: '50%',
          border: 2,
          borderColor: 'background.paper',
          bgcolor: 'primary.main',
          color: 'primary.contrastText'
        }}
      >
        <Icon icon={EditIcon} size={12} />
      </Box>
    </ButtonBase>
  )
}
