import { CheckCircle } from '@linagora/twake-icons'
import { Box, Checkbox } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

import { Icon } from '@/ds/Icon'

/** The round box that completes a task from its row. */
export function CompleteCircle({
  label,
  checked,
  disabled,
  onChange
}: {
  label: string
  checked: boolean
  disabled: boolean
  onChange: (checked: boolean) => void
}): ReactElement {
  return (
    <Checkbox
      size="small"
      checked={checked}
      disabled={disabled}
      icon={
        <Box
          component="span"
          sx={{
            width: 18,
            height: 18,
            borderRadius: '50%',
            border: 1.5,
            borderColor: 'text.secondary'
          }}
        />
      }
      checkedIcon={<Icon icon={CheckCircle} size={20} />}
      slotProps={{ input: { 'aria-label': label } }}
      onChange={event => {
        onChange(event.target.checked)
      }}
      sx={{ m: -1 }}
    />
  )
}
