import { NavItem, styled } from '@linagora/twake-mui'

// A sidebar entry whose fold arrow sits 4px past its ellipsized name, with room
// at the right end for one more button. The arrow's margin takes back the
// link's 8px padding, NavText's 1px margin and its own 5px. The link ends at
// the name, so its ::after spans the row under the buttons to make it clickable.
export const FoldingNavItem = styled(NavItem)({
  '&&': { gap: 0, paddingRight: 44 },
  '& > div > a': {
    width: 'auto',
    flex: '0 1 auto',
    minWidth: 0,
    '&::after': { content: '""', position: 'absolute', inset: 0 }
  },
  '& > button': {
    flexShrink: 0,
    marginLeft: -10,
    position: 'relative',
    zIndex: 1
  },
  '& > div:last-child': { zIndex: 1 }
})

// One step in from its parent entry, where twake-mui's secondary level sits
// two steps in.
export const SubNavItem = styled(NavItem)({ '&&': { paddingLeft: 16 } })
