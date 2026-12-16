import { FormControlLabel, Switch, Typography } from '@linagora/twake-mui'
import { useId, type ReactElement } from 'react'

/** A switch with its label, and under the label a hint that describes it. */
export function HintedSwitch({
  label,
  hint,
  checked,
  onChange
}: {
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
}): ReactElement {
  const hintId = useId()
  return (
    <>
      <FormControlLabel
        label={label}
        sx={{
          height: 40,
          m: 0,
          '& .MuiFormControlLabel-label': { fontSize: 14 }
        }}
        control={
          <Switch
            checked={checked}
            onChange={event => {
              onChange(event.target.checked)
            }}
            slotProps={{ input: { 'aria-describedby': hintId } }}
          />
        }
      />
      <Typography
        id={hintId}
        sx={{
          // Under the label, past the switch and its own padding.
          ml: '56px',
          mb: 1.5,
          // Outranks the dialog's own Typography size (SMALL_DIALOG).
          '&&&&': { fontSize: 12, lineHeight: '16px' },
          color: 'text.secondary'
        }}
      >
        {hint}
      </Typography>
    </>
  )
}
