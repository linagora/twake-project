import { ArrowUp } from '@linagora/twake-icons'
import { Box, ButtonBase, Typography } from '@linagora/twake-mui'
import type { HTMLAttributes, ReactElement, ReactNode, Ref } from 'react'

import { SelectableKey, type KeySelect } from '@/ds/Columns'
import { FittingChips, type FittingChip } from '@/ds/FittingChips'
import { Icon } from '@/ds/Icon'

// A list wide enough lines every row up in columns, the title keeping at
// least 10rem; a narrower one puts the facts on a second line under the
// title. The list's own width decides, since the sidebar narrows it.
const COLUMNS = '@container list (min-width: 58rem)'
const columnGrid = {
  gridTemplateColumns: '5rem minmax(0, 1fr) 7.5rem 8rem 6.5rem 14.5rem'
}
const rowGrid = {
  display: 'grid',
  alignItems: 'center',
  columnGap: 2,
  // A fixed key column lines the titles up from row to row; a longer key
  // widens its own row rather than run under the title.
  gridTemplateColumns: 'minmax(3rem, max-content) minmax(0, 1fr) auto',
  px: 1.5
} as const

export function ListView({ children }: { children: ReactNode }): ReactElement {
  return <Box sx={{ container: 'list / inline-size' }}>{children}</Box>
}

interface ListColumn {
  label: string
  sort?: { order: 'ascending' | 'descending' | 'none'; onSort: () => void }
}

// A narrow list keeps only the columns it sorts on, as a row of buttons.
export function ListHeader({
  columns
}: {
  columns: [ListColumn, ListColumn, ListColumn, ListColumn, ListColumn]
}): ReactElement {
  const sorted = columns.some(
    ({ sort }) => sort !== undefined && sort.order !== 'none'
  )
  return (
    <Box
      role="row"
      sx={{
        ...rowGrid,
        display: 'flex',
        [COLUMNS]: { ...columnGrid, display: 'grid' },
        // A narrow list has no heading row, as the phone design, unless it
        // is sorted: the row then says how, and undoes it.
        ...(!sorted && {
          '@container list (max-width: 57.99rem)': { display: 'none' }
        }),
        py: 0.5,
        mb: 1,
        borderBottom: 1,
        borderColor: 'divider'
      }}
    >
      {columns.map(({ label, sort }, index) => (
        <Box
          key={label}
          role="columnheader"
          aria-sort={sort?.order}
          sx={{
            display: sort ? 'block' : 'none',
            [COLUMNS]: {
              display: 'block',
              gridColumn: index === 0 ? 'span 2' : undefined
            }
          }}
        >
          {sort ? (
            <ButtonBase
              onClick={sort.onSort}
              sx={{
                gap: 0.5,
                mx: -0.5,
                px: 0.5,
                py: 0.5,
                borderRadius: 1,
                typography: 'caption',
                color:
                  sort.order === 'none' ? 'text.secondary' : 'text.primary',
                fontWeight: sort.order === 'none' ? undefined : 600,
                '&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
              }}
            >
              {label}
              {sort.order !== 'none' && (
                <Icon
                  icon={ArrowUp}
                  size={12}
                  rotate={sort.order === 'descending' ? 180 : 0}
                />
              )}
            </ButtonBase>
          ) : (
            <Typography
              variant="caption"
              color="textSecondary"
              sx={{ display: 'block', py: 0.5 }}
            >
              {label}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  )
}

export function ListRow({
  label,
  taskKey,
  title,
  badge,
  done,
  people,
  nobody,
  due,
  priority,
  labels,
  moreLabels,
  ref,
  drag = 'none',
  highlighted = false,
  select,
  phone = false,
  ...rest
}: Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  select?: KeySelect | undefined
  /** Every label shown, wrapping, and the badge among the facts, as the phone design. */
  phone?: boolean
  label: string
  taskKey: string
  title: ReactNode
  /** A state shown after the title, above the row's click area. */
  badge?: ReactNode
  done: boolean
  people: ReactNode
  /** Said in the people column when nobody has the task; a phone leaves it out. */
  nobody?: string | undefined
  due: ReactNode
  priority: ReactNode
  labels: FittingChip[]
  moreLabels: (count: number, names: string) => string
  ref?: Ref<HTMLElement>
  /** `placeholder` is the slot a dragged row leaves, faded as in Twake Drive. */
  drag?: 'none' | 'placeholder'
  /** The task just created, standing out as a selected one. */
  highlighted?: boolean
}): ReactElement {
  return (
    <Box
      {...rest}
      ref={ref}
      component="li"
      aria-label={label}
      data-new-task={highlighted ? '' : undefined}
      sx={theme => ({
        ...rowGrid,
        rowGap: 0.5,
        py: { xs: 1.25, sm: 1 },
        // A phone's row runs from edge to edge.
        columnGap: { xs: 1, sm: 2 },
        mx: { xs: -2, sm: 0 },
        px: { xs: 2, sm: 1.5 },
        [COLUMNS]: { ...columnGrid, py: 0.5 },
        position: 'relative',
        listStyle: 'none',
        minHeight: 44,
        borderBottom: 1,
        borderColor: 'divider',
        '&:hover, &:focus-within': { bgcolor: 'action.hover' },
        '&:focus-visible': {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: -2
        },
        ...(drag === 'placeholder' && { opacity: 0.5 }),
        ...(select?.checked && {
          '&, &:hover, &:focus-within': { bgcolor: 'action.selected' }
        }),
        ...(highlighted && {
          bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.08),
          '&:hover, &:focus-within': {
            bgcolor: theme.alpha(theme.vars.palette.primary.main, 0.12)
          }
        }),
        '& .ListRow-title button': {
          display: 'block',
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          textDecoration: 'inherit'
        },
        '& .ListRow-title button::after': {
          content: '""',
          position: 'absolute',
          inset: 0
        },
        '& .ListRow-title button:focus-visible': { outline: 'none' }
      })}
    >
      <SelectableKey taskKey={taskKey} select={select} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
        <Box
          className="ListRow-title u-ellipsis"
          sx={{
            minWidth: 0,
            color: done ? 'text.secondary' : 'text.primary',
            textDecoration: done ? 'line-through' : 'none'
          }}
        >
          {title}
        </Box>
        {badge && !phone && <Badge>{badge}</Badge>}
      </Box>
      <Box
        sx={{
          // A phone's facts line up under the title, the people at the end.
          display: 'flex',
          gridColumn: '2 / 3',
          minHeight: 24,
          alignItems: 'center',
          gap: phone ? 0.75 : 1,
          ...(phone && { flexWrap: 'wrap' }),
          '&:empty': { display: 'none' },
          '& > *': { minWidth: 0 },
          [COLUMNS]: { display: 'contents' }
        }}
      >
        <Cell column={5}>{priority}</Cell>
        <Cell column={4}>{due}</Cell>
        {badge && phone && <Badge>{badge}</Badge>}
        {phone ? (
          labels.map(each => (
            <Box key={each.key} component="span" sx={{ display: 'flex' }}>
              {each.chip}
            </Box>
          ))
        ) : (
          <Box
            sx={{
              flex: '1 1 0',
              minWidth: 0,
              [COLUMNS]: { gridColumn: 6, gridRow: 1 }
            }}
          >
            {labels.length > 0 && (
              <FittingChips chips={labels} moreLabel={moreLabels} />
            )}
          </Box>
        )}
      </Box>
      <Box
        sx={{
          gridColumn: 3,
          gridRow: '1 / span 2',
          display: 'flex',
          alignItems: 'center',
          '&& > *': { ml: 0 },
          '&:empty': { display: 'none' },
          [COLUMNS]: { gridRow: 1, '&:empty': { display: 'flex' } }
        }}
      >
        {people ??
          (nobody && (
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{
                display: 'none',
                fontSize: 13,
                [COLUMNS]: { display: 'block' }
              }}
            >
              {nobody}
            </Typography>
          ))}
      </Box>
    </Box>
  )
}

function Badge({ children }: { children: ReactNode }): ReactElement {
  return (
    <Box
      sx={{
        position: 'relative',
        flex: '0 1 auto',
        minWidth: 0,
        overflow: 'hidden',
        display: 'flex',
        gap: 1
      }}
    >
      {children}
    </Box>
  )
}

function Cell({
  column,
  children
}: {
  /** Its column once the list is wide enough for columns. */
  column: number
  children: ReactNode
}): ReactElement {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        // At the start of its column, as the designs line up the avatars.
        '&& > *': { ml: 0 },
        '&:empty': { display: 'none' },
        // Row 1 too: placed out of order, a cell would start a new row.
        [COLUMNS]: {
          gridColumn: column,
          gridRow: 1,
          '&:empty': { display: 'flex' }
        }
      }}
    >
      {children}
    </Box>
  )
}
