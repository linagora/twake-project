import { Box, Button, styled, Typography } from '@linagora/twake-mui'
import type { MouseEvent, ReactElement, ReactNode } from 'react'

import { EditIcon } from '@/ds/EditIcon'
import { Icon, type IconProps } from '@/ds/Icon'
import { DIALOG_FIELD } from '@/ds/LabeledField'

const row = {
  display: 'flex',
  alignItems: 'center',
  columnGap: 1.5,
  rowGap: 1,
  py: 0.75,
  minHeight: 56,
  '& + &': { borderTop: 1, borderColor: 'divider' }
} as const

export function SettingsRow({
  icon,
  label,
  labelId,
  hint,
  stacked = false,
  children
}: {
  icon?: IconProps['icon']
  label: string
  labelId?: string
  hint?: string | false
  /** The controls take the row's whole width, under the label. */
  stacked?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Box sx={{ ...row, flexWrap: 'wrap' }}>
      {icon && (
        <Box sx={{ display: 'flex', color: 'text.primary' }}>
          <Icon icon={icon} size={20} />
        </Box>
      )}
      <Box sx={{ flex: '1 1 10rem', minWidth: 0 }}>
        <Typography id={labelId} variant="body2">
          {label}
        </Typography>
        {hint && (
          <Typography variant="caption" color="textSecondary" component="p">
            {hint}
          </Typography>
        )}
      </Box>
      {stacked ? (
        <Box sx={{ flexBasis: '100%', display: 'grid', gap: 1.5 }}>
          {children}
        </Box>
      ) : (
        children
      )}
    </Box>
  )
}

/** A heading over rows, 16 px semibold, as the designs. */
export function SettingsHeading({
  first = false,
  children
}: {
  first?: boolean
  children: ReactNode
}): ReactElement {
  return (
    <Typography
      component="h3"
      sx={{
        fontSize: 16,
        lineHeight: '24px',
        fontWeight: 600,
        mt: first ? 0 : 2.5,
        mb: 0.5
      }}
    >
      {children}
    </Typography>
  )
}

/** A row's select, 184 by 44 px, then its actions in a 76 px slot. */
export function SettingsControls({
  select,
  actions
}: {
  select: ReactNode
  actions?: ReactNode
}): ReactElement {
  return (
    <>
      <Box
        sx={{
          width: 184,
          flex: 'none',
          '& .MuiInputBase-root': { width: '100%' },
          ...DIALOG_FIELD
        }}
      >
        {select}
      </Box>
      <Box
        sx={{
          width: 76,
          flex: 'none',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 0.5
        }}
      >
        {actions}
      </Box>
    </>
  )
}

/**
 * A light blue pill, as "New field"; small in a group's header, as
 * "Move to today".
 */
export const TonalButton = styled(Button)(({ theme }) => ({
  height: 40,
  padding: theme.spacing(0, 2.5, 0, 2),
  borderRadius: 100,
  border: 0,
  backgroundColor: theme.alpha(theme.vars.palette.primary.main, 0.12),
  color: theme.vars.palette.primary.main,
  fontWeight: 500,
  '&:hover': {
    border: 0,
    backgroundColor: theme.alpha(theme.vars.palette.primary.main, 0.2)
  },
  '&.MuiButton-sizeSmall': {
    height: 32,
    minWidth: 0,
    padding: theme.spacing(0, 1.75),
    fontSize: 13,
    '& .MuiButton-startIcon': { marginLeft: 0, marginRight: 6 }
  }
}))

/** A row's value, opening its picker; `empty` greys it, as "None". */
export function SettingsValue({
  label,
  empty = false,
  onClick,
  children
}: {
  label: string
  empty?: boolean
  onClick: (event: MouseEvent<HTMLElement>) => void
  children: ReactNode
}): ReactElement {
  return (
    <Button
      variant="text"
      size="small"
      aria-haspopup="dialog"
      aria-label={label}
      endIcon={<Icon icon={EditIcon} size={14} />}
      onClick={onClick}
      sx={{
        color: empty ? 'text.secondary' : 'text.primary',
        '& .MuiButton-endIcon': { color: 'text.secondary' }
      }}
    >
      {children}
    </Button>
  )
}
