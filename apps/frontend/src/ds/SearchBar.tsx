import { Magnifier } from '@linagora/twake-icons'
import {
  Box,
  ButtonBase,
  SearchBar as TwakeSearchBar,
  styled
} from '@linagora/twake-mui'
import type { ComponentProps, ReactElement, SVGAttributes } from 'react'

import { Icon } from '@/ds/Icon'

// twake-mui's SearchBar draws its icon with twake-icons' Icon, which leaves
// it exposed to screen readers.
function HiddenMagnifier(props: SVGAttributes<SVGSVGElement>): ReactElement {
  return <Magnifier {...props} aria-hidden />
}

function MagnifierSearchBar(
  props: ComponentProps<typeof TwakeSearchBar>
): ReactElement {
  return <TwakeSearchBar icon={HiddenMagnifier} {...props} />
}

// twake-mui's SearchBar bakes in the light palette; the theme's CSS variables
// follow a color scheme switched at runtime.
export const SearchBar = styled(MagnifierSearchBar)(({ theme }) => ({
  '&&': {
    backgroundColor: theme.vars.palette.background.default,
    // Its own clear button stands in for the browser's.
    '& input::-webkit-search-cancel-button': { display: 'none' },
    '&.SearchBar-focused': {
      backgroundColor: theme.vars.palette.background.paper,
      borderColor: theme.vars.palette.primary.main
    }
  },
  '& .SearchBar-icon': {
    color: theme.vars.palette.text.secondary,
    margin: theme.spacing(0, 0.5, 0, 1),
    '& svg': { width: 16, height: 16 }
  },
  '& .SearchBar-focusHighlight': {
    backgroundColor: theme.vars.palette.action.hover
  }
}))

export const Kbd = styled('kbd')(({ theme }) => ({
  flex: 'none',
  display: 'flex',
  alignItems: 'center',
  height: 24,
  padding: theme.spacing(0, 1),
  borderRadius: 4,
  font: 'inherit',
  fontSize: 12,
  fontWeight: 500,
  color: theme.vars.palette.text.secondary
}))

/** The app bar's search, drawn as a field: it opens the search palette. */
export function SearchButton({
  label,
  text,
  shortcut,
  onOpen,
  onPaper = false
}: {
  label: string
  /** The words searched, in place of the placeholder. */
  text: string
  shortcut: string
  onOpen: () => void
  /** On a bar of the paper's color, as the platform bar, in both themes. */
  onPaper?: boolean
}): ReactElement {
  return (
    <ButtonBase
      aria-label={label}
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      onClick={onOpen}
      sx={{
        height: 40,
        minWidth: 0,
        gap: 1.5,
        px: 2,
        justifyContent: 'flex-start',
        borderRadius: 100,
        // Below lg it sits on the page's sheet rather than on the grey bar.
        bgcolor: onPaper
          ? 'background.default'
          : { xs: 'background.default', lg: 'background.paper' },
        color: text ? 'text.primary' : 'text.secondary',
        typography: 'body1',
        fontSize: 14
      }}
    >
      <Box component="span" sx={{ display: 'flex', color: 'text.secondary' }}>
        <Icon icon={Magnifier} size={16} color="currentColor" />
      </Box>
      <Box
        component="span"
        sx={{
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          textAlign: 'start'
        }}
      >
        {text || label}
      </Box>
      <Kbd sx={{ display: { xs: 'none', md: 'flex' }, px: 0 }}>{shortcut}</Kbd>
    </ButtonBase>
  )
}
