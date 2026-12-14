import { Archive, Dots, Palette, Restore, Trash } from '@linagora/twake-icons'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  IconButton,
  TextField,
  Typography
} from '@linagora/twake-mui'
import { useId, useState, type ElementType, type ReactElement } from 'react'

import { ConfirmDialog } from '@/ds/ConfirmDialog'
import { DialogHeader } from '@/ds/DialogHeader'
import { EditIcon } from '@/ds/EditIcon'
import { Icon } from '@/ds/Icon'
import { IconMenuItem } from '@/ds/IconMenuItem'
import { BesideAvatar, FormRows, LabeledField } from '@/ds/LabeledField'
import { Menu } from '@/ds/Menu'
import {
  hasOwnCover,
  isAdmin,
  isArchivable,
  isManageable,
  isRenamable,
  type BoardSummary
} from '@/domain/board'
import { BackgroundDialog } from '@/ui/boards/Backgrounds'
import { ArchiveBoardDialog } from '@/ui/boards/ArchiveBoardDialog'
import { BoardIconButton } from '@/ui/boards/BoardIconButton'
import {
  useDeleteBoards,
  useRenameBoard,
  useSetBoardArchived,
  useSetIcon
} from '@/ui/queries/boards'
import { focusOnMount } from '@/ui/focusOnMount'
import { useI18n } from '@/ui/i18n/useI18n'

type Next = 'edit' | 'archive' | 'background' | 'delete'

/** The actions on a board, from its card in the list of boards. */
export function BoardCardMenu({
  board
}: {
  board: BoardSummary
}): ReactElement | null {
  const { t } = useI18n()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  // A dialog opens once the menu is gone, which gives the focus back to its
  // button first.
  const [next, setNext] = useState<Next | null>(null)
  const [dialog, setDialog] = useState<Next | null>(null)
  const archive = useSetBoardArchived()
  const remove = useDeleteBoards()
  const admin = isAdmin(board.role)
  const item = (icon: ElementType, label: string, action: () => void) => (
    <IconMenuItem
      icon={icon}
      onClick={() => {
        setAnchor(null)
        action()
      }}
    >
      {label}
    </IconMenuItem>
  )
  // Its actions are an admin's; the others star a board from its card.
  if (!admin) return null

  return (
    <>
      <IconButton
        size="small"
        aria-label={t('boards.menu', { name: board.name })}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={event => {
          setAnchor(event.currentTarget)
        }}
      >
        <Icon icon={Dots} />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => {
          setAnchor(null)
        }}
        slotProps={{
          transition: {
            onExited: () => {
              setDialog(next)
              setNext(null)
            }
          }
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {isManageable(board) &&
          item(
            Palette,
            t(hasOwnCover(board) ? 'background.change' : 'background.add'),
            () => {
              setNext('background')
            }
          )}
        {isRenamable(board) &&
          item(EditIcon, t('board.edit'), () => {
            setNext('edit')
          })}
        {isArchivable(board) &&
          item(
            board.archived ? Restore : Archive,
            t(board.archived ? 'archive.restore' : 'archive.archiveBoard'),
            () => {
              if (board.archived) {
                archive.mutate({ boardId: board.id, archived: false })
              } else setNext('archive')
            }
          )}
        {isArchivable(board) &&
          board.archived &&
          item(Trash, t('archive.delete'), () => {
            setNext('delete')
          })}
      </Menu>
      {dialog === 'background' && (
        <BackgroundDialog
          board={board}
          onClose={() => {
            setDialog(null)
          }}
        />
      )}
      {dialog === 'edit' && (
        <EditBoardDialog
          board={board}
          onClose={() => {
            setDialog(null)
          }}
        />
      )}
      {dialog === 'archive' && (
        <ArchiveBoardDialog
          name={board.name}
          onCancel={() => {
            setDialog(null)
          }}
          onArchive={() => {
            setDialog(null)
            archive.mutate({ boardId: board.id, archived: true })
          }}
        />
      )}
      {dialog === 'delete' && (
        <ConfirmDialog
          icon={Trash}
          labels={{
            title: t('archive.deleteBoardTitle', { name: board.name }),
            text: t('archive.deleteBoardText'),
            cancel: t('archive.cancel'),
            confirm: t('archive.delete')
          }}
          pending={remove.isPending || remove.isSuccess}
          error={remove.isError && t('archive.failed')}
          onCancel={() => {
            setDialog(null)
          }}
          onConfirm={() => {
            remove.mutate([board.id])
          }}
        />
      )}
    </>
  )
}

function EditBoardDialog({
  board,
  onClose
}: {
  board: BoardSummary
  onClose: () => void
}): ReactElement {
  const { t } = useI18n()
  const titleId = useId()
  const nameId = useId()
  const [name, setName] = useState(board.name)
  const [icon, setIcon] = useState(board.icon)
  const rename = useRenameBoard(board.id)
  const saveIcon = useSetIcon(board.id)

  return (
    <Dialog open onClose={onClose} aria-labelledby={titleId} size="small">
      <form
        onSubmit={event => {
          event.preventDefault()
          const next = name.trim()
          void Promise.all([
            next !== board.name && rename.mutateAsync(next),
            icon !== board.icon && saveIcon.mutateAsync(icon)
          ]).then(onClose, () => undefined)
        }}
      >
        <DialogHeader
          id={titleId}
          title={t('board.edit')}
          close={{ label: t('newBoard.close'), onClick: onClose }}
        />
        <Divider />
        <DialogContent className="u-pb-1-half">
          <FormRows>
            <BesideAvatar
              avatar={<BoardIconButton icon={icon} onPick={setIcon} />}
            >
              <LabeledField id={nameId} label={t('board.renameName')}>
                <TextField
                  id={nameId}
                  value={name}
                  onChange={event => {
                    setName(event.target.value)
                  }}
                  required
                  fullWidth
                  inputRef={focusOnMount}
                  slotProps={{ htmlInput: { maxLength: 100 } }}
                />
              </LabeledField>
            </BesideAvatar>
            {(rename.isError || saveIcon.isError) && (
              <Typography role="alert" color="error">
                {t('board.editFailed')}
              </Typography>
            )}
          </FormRows>
        </DialogContent>
        <Divider />
        <DialogActions>
          <Button variant="secondary" onClick={onClose}>
            {t('section.cancel')}
          </Button>
          <Button
            type="submit"
            disabled={rename.isPending || saveIcon.isPending || !name.trim()}
          >
            {t('board.save')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
