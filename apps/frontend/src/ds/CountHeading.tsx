import { Typography } from '@linagora/twake-mui'
import type { ReactElement } from 'react'

/** A list's title with how many it holds beside it, in grey. */
export function CountHeading({
  id,
  title,
  count
}: {
  id: string
  title: string
  count: number
}): ReactElement {
  return (
    <Typography
      id={id}
      component="h1"
      sx={{ fontSize: 16, lineHeight: '24px', fontWeight: 600, mb: 1.5 }}
    >
      {title}{' '}
      <Typography
        component="span"
        color="textSecondary"
        sx={{ fontSize: 14, fontWeight: 400 }}
      >
        {count}
      </Typography>
    </Typography>
  )
}
