import { Box } from '@linagora/twake-mui'
import { Fragment, type ReactElement } from 'react'

/**
 * Keyboard shortcuts, one per row: the keys to press in turn, joined by
 * `then`, and what they do.
 */
export function KeyList({
  rows,
  then
}: {
  rows: { keys: string[]; label: string }[]
  then: string
}): ReactElement {
  return (
    <Box component="dl" sx={{ m: 0 }}>
      {rows.map(({ keys, label }) => (
        <Box
          key={keys.join(' ')}
          sx={{
            display: 'flex',
            alignItems: 'center',
            minHeight: 36,
            borderTop: 1,
            borderColor: 'divider'
          }}
        >
          <Box
            component="dt"
            sx={{
              width: 136,
              flex: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {keys.map((key, index) => (
              <Fragment key={key}>
                {index > 0 && (
                  <Box
                    component="span"
                    sx={{ fontSize: 13, color: 'text.secondary' }}
                  >
                    {then}
                  </Box>
                )}
                <Box
                  component="kbd"
                  sx={{
                    minWidth: 24,
                    height: 24,
                    boxSizing: 'border-box',
                    px: '6px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    border: 1,
                    borderBottomWidth: 2,
                    borderColor: 'divider',
                    bgcolor: 'action.hover',
                    font: '500 13px ui-monospace, monospace'
                  }}
                >
                  {key}
                </Box>
              </Fragment>
            ))}
          </Box>
          <Box component="dd" sx={{ m: 0, fontSize: 14 }}>
            {label}
          </Box>
        </Box>
      ))}
    </Box>
  )
}
