import {
  Archive,
  Bell,
  CalendarPermissions,
  CalendarToday,
  Comment,
  Check,
  Filter,
  HelpOutlined,
  Logout,
  Plus,
  Profile,
  Setting,
  Trash
} from '@linagora/twake-icons'
import {
  Divider,
  IconButton,
  Link,
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  NavIcon,
  NavItem,
  NavText,
  Popover,
  Typography
} from '@linagora/twake-mui'
import {
  useRef,
  useState,
  type ElementType,
  type ReactElement,
  type RefObject
} from 'react'
import {
  Outlet,
  Link as RouterLink,
  useLocation,
  useMatch,
  useNavigate,
  useSearchParams
} from 'react-router'

import {
  AccountCard,
  AppFrame,
  CountPill,
  OneLineNavText,
  SidebarButton,
  SidebarNav,
  SidebarSection,
  SidebarShelves
} from '@/ds/AppFrame'
import projectIcon from '@/assets/project.svg'
import { BrandMark, PhoneBrand, TopBar, TopBarSearch } from '@/ds/TopBar'
import { AddButton } from '@/ds/AddButton'
import { SearchButton } from '@/ds/SearchBar'
import { useContrast } from '@/ds/contrast'
import { BoardNavIcon } from '@/ds/BoardNavIcon'
import { Icon } from '@/ds/Icon'
import { IconMenuItem } from '@/ds/IconMenuItem'
import { HomeIcon } from '@/ds/OutlineIcons'
import {
  DrawerTitle,
  PhoneFab,
  PhoneSearchButton,
  useNarrowScreen
} from '@/ds/PhoneShell'
import { FoldingNavItem } from '@/ds/SidebarNavItems'
import { displayName } from '@/domain/person'
import { SearchPalette, shortcutLabel } from '@/ui/agenda/SearchPalette'
import { PhoneSearchBar } from '@/ui/agenda/SearchScreen'
import { useBoardName } from '@/ui/boards/BoardsScreen'
import { NewBoardDialog } from '@/ui/boards/NewBoardDialog'
import { PersonAvatar } from '@/ui/boards/PersonAvatar'
import { useRecentBoards } from '@/ui/boards/recentBoards'
import { useBoards } from '@/ui/queries/boards'
import { useUnreadNotifications } from '@/ui/queries/notifications'
import { useFeedback } from '@/ui/shell/AppFeedback'
import { PlatformBar } from '@/ui/shell/PlatformBar'
import { NewTaskFromUrl } from '@/ui/shell/NewTaskDialog'
import { NewTaskHighlightProvider } from '@/ui/shell/NewTaskHighlight'
import { SidebarAction, SidebarLink } from '@/ui/shell/SidebarLink'
import { ShortcutsHelp, useShortcuts } from '@/ui/shell/Shortcuts'
import { agendaPreset, useNewTaskParam } from '@/ui/shell/useNewTaskParam'
import { useI18n } from '@/ui/i18n/useI18n'
import { useSession } from '@/ui/session/SessionGate'
import { useSettings } from '@/ui/settings/useSettings'

const AGENDAS = ['today', 'upcoming', 'mine'] as const

export function AppShell(): ReactElement {
  const { openNewTask } = useNewTaskParam()
  const { pathname, key } = useLocation()
  // Home lists the person's own tasks, as My tasks does.
  const agenda =
    pathname === '/' ? 'mine' : AGENDAS.find(view => pathname === `/${view}`)
  const startNewTask = (): void => {
    openNewTask(agenda && agendaPreset(agenda))
  }
  const [help, setHelp] = useState(false)
  const showHelp = (): void => {
    setHelp(true)
  }
  const [searching, setSearching] = useState(false)
  const { t } = useI18n()
  const navigate = useNavigate()
  const narrow = useNarrowScreen()
  const feedback = useFeedback()
  // A phone has no room for the palette: its search is the page.
  const phoneField = useRef<HTMLInputElement>(null)
  const openSearch = (): void => {
    if (!narrow) setSearching(true)
    else if (pathname === '/search') phoneField.current?.focus()
    else void navigate('/search')
  }
  const [creatingBoard, setCreatingBoard] = useState(false)
  const lit = useLitEntry()
  // The phone menu is open on the page it was opened on: the next one, or
  // the same one followed again, closes it. Forgotten on leaving, so that Back
  // to that page does not open it again.
  const [menuAt, setMenuAt] = useState<string | null>(null)
  if (menuAt !== null && menuAt !== key) setMenuAt(null)
  // A new task goes in the board it is created from, else in the Inbox.
  const inBoardId = useMatch('/boards/:boardId/*')?.params.boardId
  useShortcuts({
    newTask: startNewTask,
    search: () => {
      if (searching) setSearching(false)
      else openSearch()
    },
    help: showHelp
  })

  return (
    <AppFrame
      topBar={
        <Header
          phoneField={phoneField}
          onSearch={openSearch}
          onHelp={showHelp}
        />
      }
      fab={
        // Search keeps the whole screen for its results.
        pathname !== '/search' && (
          // The boards page's one action is a new board.
          <PhoneFab
            label={t(
              pathname === '/boards' ? 'newBoard.create' : 'newTask.open'
            )}
            text={t('boards.create')}
            onClick={() => {
              if (pathname === '/boards') setCreatingBoard(true)
              else startNewTask()
            }}
          >
            <Icon icon={Plus} size={16} />
          </PhoneFab>
        )
      }
      skipLabel={t('app.skipToContent')}
      menu={{
        label: t('app.mainMenu'),
        open: menuAt === key,
        setOpen: open => {
          setMenuAt(open ? key : null)
        }
      }}
      sidebar={
        <>
          {narrow ? (
            <DrawerTitle
              title={t('app.shortName')}
              action={
                <>
                  <PhoneSearchButton
                    label={t('search.label')}
                    onClick={openSearch}
                  />
                  <AddButton label={t('newTask.open')} onClick={startNewTask} />
                </>
              }
            />
          ) : (
            // Twake Drive's wording; screen readers still hear what it creates.
            <SidebarButton
              startIcon={<Icon icon={Plus} size={12} />}
              aria-label={t('newTask.open')}
              onClick={startNewTask}
            >
              {t('newTask.create')}
            </SidebarButton>
          )}
          <AppNav boardsLit={lit.boards} />
          <Recent lit={lit.board} />
          <ShelfLinks
            archivesLit={lit.archives}
            feedback={
              narrow && feedback
                ? () => {
                    // An open drawer would trap the focus away from the form.
                    setMenuAt(null)
                    feedback()
                  }
                : null
            }
          />
        </>
      }
    >
      <NewTaskHighlightProvider>
        <Outlet />
        <NewTaskFromUrl inBoardId={inBoardId} />
      </NewTaskHighlightProvider>
      {searching && (
        <SearchPalette
          onNewTask={title => {
            openNewTask({ ...(agenda && agendaPreset(agenda)), title })
          }}
          onClose={() => {
            setSearching(false)
          }}
        />
      )}
      {help && (
        <ShortcutsHelp
          onClose={() => {
            setHelp(false)
          }}
        />
      )}
      {creatingBoard && (
        <NewBoardDialog
          onClose={() => {
            setCreatingBoard(false)
          }}
          onCreated={board => {
            setCreatingBoard(false)
            void navigate(`/boards/${board.id}`, { state: { created: true } })
          }}
        />
      )}
    </AppFrame>
  )
}

function Header({
  phoneField,
  onSearch,
  onHelp
}: {
  phoneField: RefObject<HTMLInputElement | null>
  onSearch: () => void
  onHelp: () => void
}): ReactElement {
  const { t } = useI18n()
  const { sdk } = useSession()
  const narrow = useNarrowScreen()
  const onResults = useMatch('/search') !== null
  const [params] = useSearchParams()

  if (narrow && onResults) return <PhoneSearchBar inputRef={phoneField} />

  // Below lg, as the other apps, the search is an icon before their menus.
  const search = narrow ? (
    <PhoneSearchButton label={t('search.label')} onClick={onSearch} />
  ) : (
    <TopBarSearch>
      <SearchButton
        label={t('search.label')}
        text={onResults ? (params.get('q') ?? '') : ''}
        shortcut={shortcutLabel()}
        onOpen={onSearch}
        onPaper={Boolean(sdk)}
      />
    </TopBarSearch>
  )

  // A phone's bar starts with the app's logo and name, as the phone design,
  // where twake-bar shows the Workplace logo alone.
  const home = (
    <Link
      component={RouterLink}
      to="/"
      underline="none"
      aria-label={t('app.name')}
    >
      <PhoneBrand icon={projectIcon} name={t('app.shortName')} />
    </Link>
  )

  // The platform bar holds the account.
  return sdk ? (
    <PlatformBar
      sdk={sdk}
      slots={
        narrow
          ? { left: home, right: search }
          : { search: <div className="u-mh-2">{search}</div> }
      }
    />
  ) : (
    <TopBar>
      {narrow ? (
        home
      ) : (
        <Link
          component={RouterLink}
          to="/"
          underline="none"
          aria-label={t('app.name')}
        >
          <BrandMark name={t('app.name')} />
        </Link>
      )}
      {search}
      <AccountMenu onHelp={onHelp} />
    </TopBar>
  )
}

function AccountMenu({ onHelp }: { onHelp: () => void }): ReactElement {
  const { t } = useI18n()
  const { user, signOut } = useSession()
  const contrast = useContrast()
  const feedback = useFeedback()
  const { data: settings } = useSettings()
  const email = user.email ?? ''
  const name = displayName({ email, name: settings?.name ?? user.name ?? null })
  const { pathname } = useLocation()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [openedOn, setOpenedOn] = useState(pathname)
  if (anchor !== null && openedOn !== pathname) setAnchor(null)
  const close = (): void => {
    setAnchor(null)
  }
  const avatar = (size: 's' | 'l'): ReactElement => (
    <PersonAvatar
      email={email}
      name={name}
      avatar={settings?.avatar}
      size={size}
    />
  )

  return (
    <>
      <IconButton
        aria-label={name}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={event => {
          setAnchor(event.currentTarget)
          setOpenedOn(pathname)
        }}
      >
        {avatar('s')}
      </IconButton>
      {/* A Popover rather than a Menu, so that the identity sits outside the
          menu, which holds menu items only. */}
      <Popover
        anchorEl={anchor}
        open={anchor !== null}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <AccountCard
          avatar={avatar('l')}
          name={name}
          email={email === name ? undefined : email}
        />
        <Divider />
        <MenuList
          autoFocusItem
          onKeyDown={event => {
            if (event.key === 'Tab') {
              event.preventDefault()
              close()
            }
            if (event.key === '?') close()
          }}
        >
          <MenuItem
            aria-keyshortcuts="?"
            onClick={() => {
              close()
              onHelp()
            }}
          >
            <ListItemIcon>
              <Icon icon={HelpOutlined} />
            </ListItemIcon>
            <ListItemText>{t('shortcuts.title')}</ListItemText>
            <Typography variant="body2" color="textSecondary" aria-hidden>
              ?
            </Typography>
          </MenuItem>
          {feedback && (
            <MenuItem
              data-testid="twake-feedback-button"
              onClick={() => {
                close()
                feedback()
              }}
            >
              <ListItemIcon>
                <Icon icon={Comment} />
              </ListItemIcon>
              <ListItemText>{t('app.giveFeedback')}</ListItemText>
            </MenuItem>
          )}
          {/* Stays open, so the change shows at once. */}
          <IconMenuItem
            role="menuitemcheckbox"
            aria-checked={contrast.high}
            icon={contrast.high ? Check : undefined}
            onClick={() => {
              contrast.setChoice(contrast.high ? 'standard' : 'high')
            }}
          >
            {t('account.highContrast')}
          </IconMenuItem>
          <Divider component="li" />
          <MenuItem
            onClick={() => {
              close()
              void signOut()
            }}
          >
            <ListItemIcon>
              <Icon icon={Logout} />
            </ListItemIcon>
            <ListItemText>{t('session.signOut')}</ListItemText>
          </MenuItem>
        </MenuList>
      </Popover>
    </>
  )
}

/**
 * The entry lit in the sidebar: an open board lights its entry under Recent,
 * or Archives when archived, as on the designs.
 */
function useLitEntry(): {
  boards: boolean
  archives: boolean
  board: string | null
} {
  const { pathname } = useLocation()
  const boardId = useMatch('/boards/:boardId/*')?.params.boardId ?? null
  const boards = useBoards().data ?? []
  const onArchived = boards.some(
    board => board.archived && board.id === boardId
  )

  return {
    boards: pathname === '/boards',
    archives: pathname === '/archives' || onArchived,
    board: onArchived ? null : boardId
  }
}

function AppNav({ boardsLit }: { boardsLit: boolean }): ReactElement {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const unread = useUnreadNotifications().data ?? 0

  return (
    <SidebarNav aria-label={t('app.mainMenu')}>
      <AppNavLink to="/" icon={HomeIcon} label={t('home.title')} />
      <BoardsNav boardsLit={boardsLit} />
      <AppNavLink to="/today" icon={CalendarToday} label={t('agenda.today')} />
      <AppNavLink
        to="/upcoming"
        icon={CalendarPermissions}
        label={t('agenda.upcoming')}
      />
      <AppNavLink to="/mine" icon={Profile} label={t('agenda.mine')} />
      <AppNavLink
        to="/filters"
        active={pathname.startsWith('/filters')}
        icon={Filter}
        label={t('filters.title')}
      />
      <AppNavLink
        to="/notifications"
        icon={Bell}
        label={t('notifications.title')}
        count={unread}
        countLabel={t('notifications.unread', { count: unread })}
      />
    </SidebarNav>
  )
}

function AppNavLink({
  to,
  active,
  icon,
  label,
  count = 0,
  countLabel
}: {
  to: string
  active?: boolean
  icon: ElementType
  label: string
  count?: number
  countLabel?: string
}): ReactElement {
  return (
    <NavItem>
      <SidebarLink
        to={to}
        active={active}
        label={count > 0 ? countLabel : undefined}
      >
        <NavIcon icon={icon} />
        <OneLineNavText>{label}</OneLineNavText>
        <CountPill count={count} />
      </SidebarLink>
    </NavItem>
  )
}

function ShelfLinks({
  archivesLit,
  feedback
}: {
  archivesLit: boolean
  /** Only on a phone, whose bar has no help menu to hold it. */
  feedback: (() => void) | null
}): ReactElement {
  const { t } = useI18n()
  return (
    <>
      <SidebarShelves label={t('boards.shelves')}>
        <NavItem>
          <SidebarLink to="/archives" active={archivesLit}>
            <NavIcon icon={Archive} />
            <NavText>{t('boards.archives')}</NavText>
          </SidebarLink>
        </NavItem>
      </SidebarShelves>
      <SidebarShelves label={t('settings.title')} divided={false}>
        <NavItem>
          <SidebarLink to="/settings">
            <NavIcon icon={Setting} />
            <NavText>{t('settings.title')}</NavText>
          </SidebarLink>
        </NavItem>
      </SidebarShelves>
      <SidebarShelves label={t('bin.title')} divided={false}>
        <NavItem>
          <SidebarLink to="/bin">
            <NavIcon icon={Trash} />
            <NavText>{t('bin.title')}</NavText>
          </SidebarLink>
        </NavItem>
      </SidebarShelves>
      {feedback && (
        <SidebarShelves label={t('app.giveFeedback')} divided={false}>
          <NavItem>
            <SidebarAction onClick={feedback}>
              <NavIcon icon={Comment} />
              <NavText>{t('app.giveFeedback')}</NavText>
            </SidebarAction>
          </NavItem>
        </SidebarShelves>
      )}
    </>
  )
}

// All boards, with its + that makes a board.
function BoardsNav({ boardsLit }: { boardsLit: boolean }): ReactElement {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)

  return (
    <>
      <FoldingNavItem
        secondaryAction={
          <AddButton
            dense
            label={t('newBoard.title')}
            onClick={() => {
              setCreating(true)
            }}
          />
        }
      >
        <SidebarLink to="/boards" active={boardsLit}>
          <NavIcon icon={BoardNavIcon} />
          <OneLineNavText>{t('boards.allBoards')}</OneLineNavText>
        </SidebarLink>
      </FoldingNavItem>
      {creating && (
        <NewBoardDialog
          onClose={() => {
            setCreating(false)
          }}
          onCreated={board => {
            setCreating(false)
            void navigate(`/boards/${board.id}`, { state: { created: true } })
          }}
        />
      )}
    </>
  )
}

function Recent({ lit }: { lit: string | null }): ReactElement | null {
  const { t } = useI18n()
  const boardName = useBoardName()
  const boards = useBoards().data ?? []
  const recent = useRecentBoards().flatMap(id => {
    const board = boards.find(each => each.id === id && !each.archived)
    return board ? [board] : []
  })
  if (recent.length === 0) return null

  return (
    <SidebarSection label={t('boards.recent')}>
      {recent.map(board => (
        <NavItem key={board.id}>
          <SidebarLink to={`/boards/${board.id}`} active={board.id === lit}>
            <NavIcon icon={BoardNavIcon} />
            <OneLineNavText>{boardName(board)}</OneLineNavText>
          </SidebarLink>
        </NavItem>
      ))}
    </SidebarSection>
  )
}
