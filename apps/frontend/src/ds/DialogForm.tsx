import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Divider,
  InputAdornment,
  MenuItem,
  Stack,
  styled,
  TextField
} from '@linagora/twake-mui'
import type { ReactElement, ReactNode, SubmitEvent } from 'react'

import { DIALOG_FIELD } from '@/ds/LabeledField'

/**
 * A row of controls in place of a dialog's title, over a divider: what the
 * dialog acts on (pickers), then, pushed to the end, its other controls.
 */
export function DialogToolbar({
  start,
  end
}: {
  start: ReactNode
  end: ReactNode
}): ReactElement {
  return (
    <>
      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{
          flex: 'none',
          alignItems: 'center',
          flexWrap: 'wrap',
          // A phone's sheet keeps the 24 px gutters of the content, under
          // its grab handle.
          pl: { xs: 3, sm: 2, md: 3 },
          pr: 2,
          pt: { xs: 1, sm: 2 },
          pb: { xs: 0, sm: 1.75 },
          // A phone's form sheet stands as high as its design, whatever it
          // holds, and runs on from its title without a line.
          '@media (max-width: 543.95px)': {
            '.MuiDialog-paper:has(&)': { height: 'calc(100% - 96px)' }
          }
        }}
      >
        {start}
        <Stack
          direction="row"
          spacing={1}
          sx={{ ml: 'auto', alignItems: 'center' }}
        >
          {end}
        </Stack>
      </Stack>
      <Divider sx={{ display: { xs: 'none', sm: 'block' } }} />
    </>
  )
}

/** The title at the start of a `DialogToolbar`. */
export const ToolbarTitle = styled('h2')(({ theme }) => ({
  margin: 0,
  fontSize: theme.typography.pxToRem(18),
  fontWeight: 500,
  lineHeight: '24px'
}))

/** An outlined select under its `label`, for a `DialogToolbar`. */
export function ToolbarSelect({
  label,
  icon,
  value,
  options,
  onChange,
  disabled
}: {
  label: string
  icon?: ReactNode
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
  disabled: boolean
}): ReactElement {
  return (
    <TextField
      select
      size="small"
      label={label}
      value={value}
      disabled={disabled}
      slotProps={{
        input: {
          startAdornment: icon && (
            <InputAdornment position="start">{icon}</InputAdornment>
          )
        }
      }}
      onChange={event => {
        onChange(event.target.value)
      }}
      sx={{ maxWidth: '100%', minWidth: 0, ...DIALOG_FIELD }}
    >
      {options.map(option => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  )
}

/** A menu button drawn as the `ToolbarSelect`s beside it. */
export const ToolbarMenuButton = styled(Button)(({ theme }) => ({
  height: 44,
  minWidth: 0,
  maxWidth: '100%',
  padding: theme.spacing(0, 1.75),
  borderRadius: 8,
  borderColor: theme.vars.palette.divider,
  color: theme.vars.palette.text.primary,
  fontSize: theme.typography.pxToRem(14),
  fontWeight: 400,
  '&:hover': { borderColor: theme.vars.palette.text.primary },
  '& .MuiButton-endIcon': { color: theme.vars.palette.text.secondary }
}))

/** The content of a dialog that ends clear of a divider under it. */
export function DialogBody({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <DialogContent sx={{ px: { xs: 2, md: 3 }, pt: 2, pb: 1.5 }}>
      {children}
    </DialogContent>
  )
}

/** A divider across the whole width of a `DialogBody`, past its padding. */
export function BodyDivider(): ReactElement {
  return <Divider sx={{ mx: { xs: -3, sm: -2, md: -3 } }} />
}

/**
 * The actions of a dialog under a divider: `start` at one end, the buttons at
 * the other.
 */
export function SplitActions({
  start,
  children
}: {
  start: ReactNode
  children: ReactNode
}): ReactElement {
  return (
    <>
      <Divider />
      <DialogActions
        sx={{
          mx: { xs: 2, md: 3 },
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1
        }}
      >
        <div>{start}</div>
        <Stack direction="row" spacing={1}>
          {children}
        </Stack>
      </DialogActions>
    </>
  )
}

/**
 * The form around the title, content and actions of a dialog. It takes no box
 * of its own (`display: contents`): the paper, a flex column, lays the three
 * parts out itself, so the content scrolls and the title and actions stay in
 * view. Used by: `NewTaskDialog`, `TemplateDialog`.
 */
export function DialogForm({
  onSubmit,
  children
}: {
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void
  children: ReactNode
}): ReactElement {
  return (
    <Box
      component="form"
      noValidate
      onSubmit={onSubmit}
      sx={{ display: 'contents' }}
    >
      {children}
    </Box>
  )
}

/**
 * A message that stays in view between the content of a dialog and its actions:
 * a second content that never grows nor scrolls away, so it keeps the side
 * padding of the first. Used by: `NewTaskDialog`.
 */
export function DialogNotice({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <DialogContent sx={{ flex: 'none', px: { xs: 2, md: 3 }, py: 1 }}>
      {children}
    </DialogContent>
  )
}
