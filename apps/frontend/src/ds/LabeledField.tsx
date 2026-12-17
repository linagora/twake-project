import { Box, FormHelperText, Stack, Typography } from '@linagora/twake-mui'
import type { ReactElement, ReactNode } from 'react'

/** The fields of a dialog form, one under the other. */
export function FormRows({ children }: { children: ReactNode }): ReactElement {
  return (
    <Stack spacing={2.5} sx={{ pt: 1 }}>
      {children}
    </Stack>
  )
}

/** A large picture or button, and beside it what it goes with. */
export function BesideAvatar({
  avatar,
  children
}: {
  avatar: ReactNode
  children: ReactNode
}): ReactElement {
  return (
    <Stack direction="row" spacing={2.5} sx={{ alignItems: 'center' }}>
      {avatar}
      <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
    </Stack>
  )
}

/**
 * A control under its label, as in the dialogs of Twake Space, then a hint
 * and an action on it. The control describes itself by `hintId(id)`.
 */
export function LabeledField({
  id,
  label,
  hint,
  error = false,
  action,
  children
}: {
  id: string
  label: string
  hint?: ReactNode
  error?: boolean
  action?: ReactNode
  children: ReactNode
}): ReactElement {
  return (
    <Box sx={DIALOG_FIELD}>
      <Typography
        component="label"
        htmlFor={id}
        variant="body2"
        sx={{ display: 'block', fontWeight: 500, mb: 0.75 }}
      >
        {label}
      </Typography>
      {children}
      {hint && (
        <FormHelperText
          id={hintId(id)}
          error={error}
          sx={{ fontStyle: 'normal', fontSize: 12, mt: 0.75 }}
        >
          {hint}
        </FormHelperText>
      )}
      {action}
    </Box>
  )
}

export const hintId = (id: string): string => `${id}-hint`

// A dialog's one-line fields are 44 px high, below the theme's 48 and 56.
export const DIALOG_FIELD = {
  '& .MuiOutlinedInput-input:not(textarea)': { py: '10.5px' }
} as const

// One-line fields 48 px high, level with a colour button, as a label's and a
// custom field's on the designs.
const TALL_FIELD = {
  '&& .MuiOutlinedInput-input:not(textarea)': { py: '12.5px' }
} as const

/** Fields side by side, their labels on their borders, 48 px high. */
export function FieldRow({ children }: { children: ReactNode }): ReactElement {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{ alignItems: 'flex-start', ...TALL_FIELD }}
    >
      {children}
    </Stack>
  )
}

/** Rows of fields, one under the other, each 48 px high. */
export function TallFields({
  children
}: {
  children: ReactNode
}): ReactElement {
  return (
    <Stack spacing={1} sx={{ mt: 0.5, ...TALL_FIELD }}>
      {children}
    </Stack>
  )
}
