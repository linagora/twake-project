import {
  Archive,
  Check,
  Copy,
  Dots,
  Download,
  FolderMoveto,
  Left,
  List,
  Magnifier,
  MosaicMin,
  Restore,
  Setting,
  Star,
  StarOutline,
  Trash,
  Upload
} from '@linagora/twake-icons'
import { Alert, Divider, IconButton } from '@linagora/twake-mui'
import { useState, type ElementType, type ReactElement } from 'react'
import { useNavigate, useParams } from 'react-router'

import type { Shelf } from '@/application/boards'
import { EditIcon } from '@/ds/EditIcon'
import { Icon } from '@/ds/Icon'
import { IconMenuItem } from '@/ds/IconMenuItem'
import { BoardIcon } from '@/ds/BoardIcon'
import { Menu, MenuHeading } from '@/ds/Menu'
import { Toast } from '@/ds/Toast'
import {
  isArchivable,
  isEditable,
  isManageable,
  isRenamable,
  type Board
} from '@/domain/board'
import {
  ArchiveBoardDialog,
  BoardArchivedNotice
} from '@/ui/boards/ArchiveBoardDialog'
import { useBoardBackground } from '@/ui/boards/Backgrounds'
import { ExportDialog } from '@/ui/boards/ExportDialog'
import { ImportDialog } from '@/ui/boards/ImportDialog'
import { LeaveBoardDialog } from '@/ui/boards/LeaveBoardDialog'
import { ManageBoardDialog } from '@/ui/boards/ManageBoard'
import { NewBoardDialog } from '@/ui/boards/NewBoardDialog'
import { useBoardName } from '@/ui/boards/BoardsScreen'
import {
  useBoards,
  useSetBoardArchived,
  useSetBoardTemplate,
  useSetFavorite,
  useSetLayout
} from '@/ui/queries/boards'
import { useI18n } from '@/ui/i18n/useI18n'
import { useSession } from '@/ui/session/SessionGate'

export function BoardMenu({
  board,
  cover,
  onOpenShelf,
  onMove,
  onRename,
  phone = false,
  onSearch
}: {
  board: Board
  /** Off in an embed, whose settings then have no cover to choose. */
  cover: boolean
  onOpenShelf: (shelf: Shelf) => void
  onMove?: (() => void) | undefined
  onRename?: (() => void) | undefined
  /** A phone's header leaves the star and the search to the menu. */
  phone?: boolean
  /** Where the board can be searched, on a phone. */
  onSearch?: (() => void) | undefined
}): ReactElement {
  const { t } = useI18n()
  const picture = useBoardBackground(board, cover)
  const summary = useBoards().data?.find(each => each.id === board.id)
  const setFavorite = useSetFavorite()
  const name = useBoardName()(board)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  // The editor and the dialog open once the menu is gone, which gives the focus
  // back to its button first: the editor would lose the focus and close at once
  const [next, setNext] = useState<
    | 'rename'
    | 'archive'
    | 'export'
    | 'import'
    | 'copy'
    | 'leave'
    | 'manage'
    | 'search'
    | null
  >(null)
  const [managing, setManaging] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [csv, setCsv] = useState<'export' | 'import' | null>(null)
  const [copying, setCopying] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [archivedNotice, setArchivedNotice] = useState(false)
  const [templateNotice, setTemplateNotice] = useState(false)
  const setLayout = useSetLayout(board.id)
  const archive = useSetBoardArchived()
  const asTemplate = useSetBoardTemplate()
  const archivable = isArchivable(board)
  const renamable = isRenamable(board)
  const navigate = useNavigate()
  const embedded = useParams().projectId !== undefined
  const { user } = useSession()
  const me = user.email?.toLowerCase()
  // A personal project is no one else's, and a space's members are the space's.
  const self =
    !embedded &&
    !board.project.personal &&
    !board.project.managed &&
    board.members.find(member => member.email.toLowerCase() === me)
  const close = (): void => {
    setAnchor(null)
  }
  const item = (
    icon: ElementType,
    label: string,
    action: () => void,
    danger = false
  ) => (
    <IconMenuItem
      icon={icon}
      danger={danger}
      onClick={() => {
        close()
        action()
      }}
    >
      {label}
    </IconMenuItem>
  )

  return (
    <>
      {/* As tall as the other actions, so that the breadcrumb strip keeps its height. */}
      <IconButton
        size="medium"
        aria-label={t('board.menu')}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={event => {
          setAnchor(event.currentTarget)
        }}
      >
        <Icon icon={Dots} />
      </IconButton>
      <Menu
        heading={
          <MenuHeading
            tile={
              <BoardIcon
                name={board.name}
                icon={board.icon}
                cover={picture}
                size={36}
              />
            }
            title={board.name}
            below={board.project.name}
          />
        }
        anchorEl={anchor}
        open={anchor !== null}
        onClose={close}
        slotProps={{
          paper: { sx: { width: 264 } },
          transition: {
            onExited: () => {
              setNext(null)
              if (next === 'rename') onRename?.()
              if (next === 'archive') setConfirming(true)
              if (next === 'export' || next === 'import') setCsv(next)
              if (next === 'copy') setCopying(true)
              if (next === 'leave') setLeaving(true)
              if (next === 'manage') setManaging(true)
              if (next === 'search') onSearch?.()
            }
          }
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {phone &&
          summary &&
          item(
            summary.favorite ? Star : StarOutline,
            t(summary.favorite ? 'boards.unstar' : 'boards.star', { name }),
            () => {
              setFavorite.mutate({
                boardId: board.id,
                favorite: !summary.favorite
              })
            }
          )}
        {phone &&
          onSearch &&
          item(Magnifier, t('board.search'), () => {
            setNext('search')
          })}
        {phone && (summary !== undefined || onSearch !== undefined) && (
          <Divider />
        )}
        {isManageable(board) &&
          item(Setting, t('manage.button'), () => {
            setNext('manage')
          })}
        {isManageable(board) &&
          board.layout !== board.defaultLayout &&
          item(Check, t('layout.useAsDefault'), () => {
            setLayout.mutate({ layout: board.layout, everyone: true })
          })}
        {item(List, t('archive.archivedTasks'), () => {
          onOpenShelf('archived')
        })}
        {item(Trash, t('archive.trash'), () => {
          onOpenShelf('trash')
        })}
        <Divider />
        {item(Download, t('csv.export'), () => {
          setNext('export')
        })}
        {isEditable(board) &&
          item(Upload, t('csv.import'), () => {
            setNext('import')
          })}
        {renamable && <Divider />}
        {renamable &&
          item(Copy, t('copyBoard.action'), () => {
            setNext('copy')
          })}
        {renamable &&
          item(
            MosaicMin,
            t(board.boardTemplate ? 'boardTemplate.stop' : 'boardTemplate.use'),
            () => {
              const on = !board.boardTemplate
              setTemplateNotice(false)
              asTemplate.mutate(
                { boardId: board.id, on },
                {
                  onSuccess: () => {
                    setTemplateNotice(on)
                  }
                }
              )
            }
          )}
        {archivable && <Divider />}
        {renamable &&
          onRename &&
          item(EditIcon, t('board.rename'), () => {
            setNext('rename')
          })}
        {onMove && item(FolderMoveto, t('moveBoard.action'), onMove)}
        {archivable &&
          item(
            board.archived ? Restore : Archive,
            t(board.archived ? 'archive.restore' : 'archive.archiveBoard'),
            () => {
              if (board.archived) {
                setArchivedNotice(false)
                archive.mutate({ boardId: board.id, archived: false })
              } else setNext('archive')
            }
          )}
        {self && <Divider />}
        {self &&
          item(
            Left,
            t('leave.action'),
            () => {
              setNext('leave')
            },
            true
          )}
      </Menu>
      {managing && (
        <ManageBoardDialog
          board={board}
          cover={cover}
          onClose={() => {
            setManaging(false)
          }}
        />
      )}
      {csv === 'export' && (
        <ExportDialog
          board={board}
          onClose={() => {
            setCsv(null)
          }}
        />
      )}
      {csv === 'import' && (
        <ImportDialog
          board={board}
          onClose={() => {
            setCsv(null)
          }}
        />
      )}
      {copying && (
        <NewBoardDialog
          copying={board}
          embedded={embedded}
          onClose={() => {
            setCopying(false)
          }}
          onCreated={copy => {
            setCopying(false)
            void navigate(`../${copy.id}`, {
              relative: 'path',
              state: { created: true }
            })
          }}
        />
      )}
      {leaving && self && (
        <LeaveBoardDialog
          board={board}
          self={self}
          onClose={() => {
            setLeaving(false)
          }}
        />
      )}
      {templateNotice && board.boardTemplate && (
        <Toast
          open
          autoHideDuration={6000}
          onClose={(_, reason) => {
            if (reason !== 'clickaway') setTemplateNotice(false)
          }}
        >
          <Alert severity="info" role="status">
            {t('boardTemplate.on', { name: board.name })}
          </Alert>
        </Toast>
      )}
      {asTemplate.isError && (
        <Toast
          open
          autoHideDuration={6000}
          onClose={(_, reason) => {
            if (reason !== 'clickaway') asTemplate.reset()
          }}
        >
          <Alert severity="error">{t('boardTemplate.failed')}</Alert>
        </Toast>
      )}
      {confirming && (
        <ArchiveBoardDialog
          name={board.name}
          onCancel={() => {
            setConfirming(false)
          }}
          onArchive={() => {
            setConfirming(false)
            archive.mutate(
              { boardId: board.id, archived: true },
              {
                onSuccess: () => {
                  setArchivedNotice(true)
                }
              }
            )
          }}
        />
      )}
      {/* Unarchived elsewhere, from the banner, the notice has nothing to undo. */}
      {archivedNotice && board.archived ? (
        <BoardArchivedNotice
          board={board}
          undo={archive}
          onClose={() => {
            setArchivedNotice(false)
          }}
        />
      ) : (
        archive.isError && (
          <Toast
            open
            autoHideDuration={6000}
            onClose={(_, reason) => {
              if (reason !== 'clickaway') archive.reset()
            }}
          >
            <Alert severity="error">{t('archive.failed')}</Alert>
          </Toast>
        )
      )}
    </>
  )
}
