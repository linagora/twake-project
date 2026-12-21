import {
  Archive,
  CheckList,
  Copy,
  Cross,
  Dots,
  Eye,
  EyeClosed,
  FolderMoveto,
  Left,
  Link,
  Trash
} from '@linagora/twake-icons'
import {
  Button,
  Divider,
  IconButton,
  Tab,
  TextField,
  Typography,
  useAlert,
  useMediaQuery,
  useTheme
} from '@linagora/twake-mui'
import {
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode
} from 'react'

import { ApiError } from '@/application/boards'
import { ChecklistAdd } from '@/ds/Columns'
import { DiscardDialog } from '@/ds/DiscardDialog'
import { FieldArea, FieldButton } from '@/ds/FieldButton'
import { Icon } from '@/ds/Icon'
import { IconMenuItem } from '@/ds/IconMenuItem'
import { Menu } from '@/ds/Menu'
import { RichText, RichTextEditor } from '@/ds/RichText'
import {
  ActivityTabs,
  DoneToggle,
  Grow,
  Inline,
  PanelSection,
  ProgressLine,
  SidePanel
} from '@/ds/SidePanel'
import {
  isAdmin,
  isDone,
  MAX_TASK_DEPTH,
  type Board,
  type Task
} from '@/domain/board'
import { useRemoveTask } from '@/ui/boards/Archive'
import { Comments } from '@/ui/boards/Comments'
import { CopyLinkButton, useCopyLink } from '@/ui/boards/CopyLink'
import { useDuplicate } from '@/ui/boards/DuplicateTask'
import { History } from '@/ui/boards/History'
import { FollowButton, useFollow } from '@/ui/boards/Notifications'
import { useBoard, useBoardChange } from '@/ui/queries/boards'
import { useTaskDetails } from '@/ui/queries/taskDetails'
import {
  useCreateTask,
  useDescription,
  useSetDescription
} from '@/ui/queries/tasks'
import { Subtasks } from '@/ui/boards/Subtasks'
import { TaskBreadcrumb } from '@/ui/boards/TaskBreadcrumb'
import { TaskProperties, Title } from '@/ui/boards/TaskProperties'
import { TransferDialog, useTransferable } from '@/ui/boards/TransferTask'
import { useEmojiInput } from '@/ui/boards/useEmojiInput'
import { useRichTextLabels } from '@/ui/boards/useRichTextLabels'
import {
  UnsavedContext,
  useUnsaved,
  useUnsavedFields
} from '@/ui/boards/unsaved'
import {
  useExpandedPanel,
  useOpenTask,
  useTaskPanel
} from '@/ui/boards/useTaskPanel'
import { useDrivePicker } from '@/ui/drive/useDrivePicker'
import { focusOnMount } from '@/ui/focusOnMount'
import { useI18n } from '@/ui/i18n/useI18n'

export const MAX_TITLE = 500
export const MAX_DESCRIPTION = 50_000

export function TaskPanel({
  task,
  boardId,
  editable,
  depth,
  notice,
  shelved = false,
  onClose
}: {
  task: Task
  boardId: string
  editable: boolean
  depth: number
  notice?: ReactNode
  shelved?: boolean
  onClose: () => void
}): ReactElement {
  const { t } = useI18n()
  const board = useBoard(boardId).data
  useTaskDetails(boardId, task.id)
  const [tab, setTab] = useState<'comments' | 'history'>('comments')
  const tabsId = useId()
  const children = board?.tasks.filter(each => each.parentId === task.id) ?? []
  const done = children.filter(each => each.completedAt !== null).length
  const archived = shelved || (board?.archived ?? false)
  const unsaved = useUnsavedFields()
  const [asking, setAsking] = useState(false)
  const [expanded, expand] = useExpandedPanel()
  const phone = useMediaQuery(useTheme().breakpoints.down('md'), {
    noSsr: true
  })
  const close = () => {
    if (unsaved.any()) setAsking(true)
    else onClose()
  }
  const complete = editable && !archived && board && (
    <CompleteButton task={task} board={board} />
  )

  return (
    <UnsavedContext value={unsaved.mark}>
      <SidePanel
        label={`${task.key} ${task.title}`}
        onClose={close}
        unsaved={unsaved.any}
        expanded={expanded}
        onExpand={expand}
        expandLabel={t('task.expand')}
        peekLabel={t('task.peek')}
        header={
          // A phone keeps the header light: watching and the link move into
          // the task's menu, and Close is a back arrow before the breadcrumb.
          phone ? (
            <>
              <IconButton
                size="small"
                aria-label={t('task.close')}
                onClick={close}
              >
                <Icon icon={Left} />
              </IconButton>
              <TaskBreadcrumb task={task} board={board} short />
              <Grow />
              {complete}
              <TaskMenu
                task={task}
                boardId={boardId}
                editable={editable}
                share={{ expanded }}
                onRemoved={onClose}
              />
            </>
          ) : (
            <>
              <TaskBreadcrumb task={task} board={board} />
              {complete}
              <Grow />
              <FollowButton task={task} boardId={boardId} />
              <CopyLinkButton
                boardId={boardId}
                taskKey={task.key}
                expanded={expanded}
              />
              {editable && (
                <TaskMenu
                  task={task}
                  boardId={boardId}
                  editable
                  onRemoved={onClose}
                />
              )}
              <IconButton
                size="small"
                aria-label={t('task.close')}
                onClick={close}
              >
                <Icon icon={Cross} />
              </IconButton>
            </>
          )
        }
        lead={
          <>
            {notice}
            <Title task={task} boardId={boardId} editable={editable} />
          </>
        }
        aside={
          <TaskProperties
            task={task}
            boardId={boardId}
            board={board}
            editable={editable}
            archived={archived}
          />
        }
      >
        <Description task={task} boardId={boardId} editable={editable} />
        {(children.length > 0 || (editable && depth < MAX_TASK_DEPTH)) && (
          <PanelSection
            title={t('task.subtasks')}
            action={
              children.length > 0 && (
                <Inline>
                  <Icon icon={CheckList} size={14} />
                  <Typography variant="body2" color="textSecondary">
                    {`${String(done)}/${String(children.length)}`}
                  </Typography>
                </Inline>
              )
            }
          >
            {children.length > 0 && (
              <ProgressLine
                done={done}
                total={children.length}
                label={t('board.subtaskProgress', {
                  done,
                  total: children.length
                })}
              />
            )}
            {board && (
              <Subtasks
                parentId={task.id}
                tasks={board.tasks}
                boardId={boardId}
                editable={editable}
                label={t('task.subtasks')}
              />
            )}
            {editable && depth < MAX_TASK_DEPTH && (
              <AddSubtask task={task} boardId={boardId} />
            )}
          </PanelSection>
        )}
        {board &&
          children.map(child => (
            <LinkedTaskPanel
              key={child.id}
              task={child}
              tasks={board.tasks}
              boardId={boardId}
              editable={editable}
              depth={depth + 1}
            />
          ))}
        <div>
          <ActivityTabs
            value={tab}
            onChange={(_event, value: 'comments' | 'history') => {
              setTab(value)
            }}
          >
            <Tab
              value="comments"
              label={
                task.commentCount > 0
                  ? `${t('task.comments')} ${String(task.commentCount)}`
                  : t('task.comments')
              }
              id={`${tabsId}-comments`}
              aria-controls={`${tabsId}-panel`}
            />
            <Tab
              value="history"
              label={t('history.heading')}
              id={`${tabsId}-history`}
              aria-controls={`${tabsId}-panel`}
            />
          </ActivityTabs>
          <div
            role="tabpanel"
            id={`${tabsId}-panel`}
            aria-labelledby={`${tabsId}-${tab}`}
            className="u-pt-1"
          >
            <div hidden={tab !== 'comments'}>
              <Comments
                task={task}
                boardId={boardId}
                members={board?.members ?? []}
                tasks={board?.tasks ?? []}
                archived={archived}
                moderator={board !== undefined && isAdmin(board.role)}
              />
            </div>
            {tab === 'history' && <History task={task} boardId={boardId} />}
          </div>
        </div>
        {asking && (
          <DiscardDialog
            labels={{
              title: t('task.discardTitle'),
              keep: t('task.keepEditing'),
              discard: t('task.discard')
            }}
            onKeep={() => {
              setAsking(false)
            }}
            onDiscard={onClose}
          />
        )}
      </SidePanel>
    </UnsavedContext>
  )
}

export function LinkedTaskPanel({
  task,
  tasks,
  boardId,
  editable,
  depth
}: {
  task: Task
  tasks: Task[]
  boardId: string
  editable: boolean
  depth: number
}): ReactElement | null {
  const panel = useTaskPanel(task.key, tasks)
  if (!panel.open) return null
  return (
    <TaskPanel
      task={task}
      boardId={boardId}
      editable={editable}
      depth={depth}
      onClose={panel.close}
    />
  )
}

/**
 * Pressed once the task is done. A task in a section is done by moving to the
 * board's first completed one, and reopened by moving to its first open one.
 */
function CompleteButton({
  task,
  board
}: {
  task: Task
  board: Board
}): ReactElement | null {
  const { t } = useI18n()
  const { showAlert } = useAlert()
  const done = isDone(task, board.sections)
  const reopenIn = board.sections.find(
    section =>
      section.category !== 'completed' && section.category !== 'canceled'
  )
  const toggle = useBoardChange(board.id, (api, complete: boolean) =>
    complete || task.sectionId === null
      ? api.completeTask(board.id, task.id, complete ? 'completed' : null)
      : api.moveTask(board.id, task.id, { sectionId: reopenIn?.id ?? null })
  )
  if (task.canceledAt !== null) return null
  return (
    <DoneToggle
      short={t('task.completeShort')}
      done={done}
      disabled={
        toggle.isPending || (done && task.sectionId !== null && !reopenIn)
      }
      onClick={() => {
        toggle.mutate(!done, {
          onError: error => {
            showAlert({
              message:
                error instanceof ApiError && error.code === 'no_done_section'
                  ? t('agenda.noDoneSection', { board: board.name })
                  : t('task.changeFailed'),
              severity: 'error'
            })
          }
        })
      }}
    >
      {t('task.markCompleted')}
    </DoneToggle>
  )
}

function TaskMenu({
  task,
  boardId,
  editable,
  share,
  onRemoved
}: {
  task: Task
  boardId: string
  editable: boolean
  /** Leads with watching the task and copying its link, out of the header. */
  share?: { expanded: boolean }
  onRemoved: () => void
}): ReactElement {
  const { t } = useI18n()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [moving, setMoving] = useState(false)
  const remove = useRemoveTask(boardId, task)
  const movable = useTransferable(task, boardId)
  const copy = useDuplicate(boardId, task, useOpenTask())
  const follow = useFollow(task, boardId)
  const link = useCopyLink(boardId, task.key, share?.expanded ?? false)
  const choose = (action: () => void) => () => {
    setAnchor(null)
    action()
  }
  const shareItems = share
    ? [
        <IconMenuItem
          key="follow"
          icon={follow.followed ? EyeClosed : Eye}
          disabled={!follow.known}
          onClick={choose(follow.toggle)}
        >
          {follow.followed
            ? t('notifications.unfollow')
            : t('notifications.follow')}
        </IconMenuItem>,
        <IconMenuItem
          key="link"
          icon={Link}
          onClick={event => {
            setAnchor(null)
            link.copy(event.currentTarget)
          }}
        >
          {t('task.copyLink')}
        </IconMenuItem>
      ]
    : []
  const editItems = editable
    ? [
        <IconMenuItem key="copy" icon={Copy} onClick={choose(copy.duplicate)}>
          {t('task.duplicate')}
        </IconMenuItem>,
        movable && (
          <IconMenuItem
            key="move"
            icon={FolderMoveto}
            onClick={choose(() => {
              setMoving(true)
            })}
          >
            {t('transfer.title')}
          </IconMenuItem>
        ),
        <IconMenuItem
          key="archive"
          icon={Archive}
          onClick={choose(() => {
            remove.mutate('archived', { onSuccess: onRemoved })
          })}
        >
          {t('archive.archive')}
        </IconMenuItem>,
        <IconMenuItem
          key="delete"
          icon={Trash}
          onClick={choose(() => {
            remove.mutate('trash', { onSuccess: onRemoved })
          })}
        >
          {t('archive.delete')}
        </IconMenuItem>
      ]
    : []

  return (
    <>
      <IconButton
        size="small"
        aria-label={t('task.options')}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={event => {
          setAnchor(event.currentTarget)
        }}
      >
        <Icon icon={Dots} />
      </IconButton>
      {remove.isError && (
        <Typography role="alert" variant="caption" color="error">
          {t('archive.failed')}
        </Typography>
      )}
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => {
          setAnchor(null)
        }}
      >
        {shareItems}
        {share && editable && <Divider />}
        {editItems}
      </Menu>
      {link.notice}
      {copy.notice}
      {moving && (
        <TransferDialog
          task={task}
          boardId={boardId}
          onMoved={onRemoved}
          onClose={() => {
            setMoving(false)
          }}
        />
      )}
    </>
  )
}

function Description({
  task,
  boardId,
  editable
}: {
  task: Task
  boardId: string
  editable: boolean
}): ReactElement {
  const { t } = useI18n()
  const labels = useRichTextLabels()
  const drive = useDrivePicker()
  const emojiInput = useEmojiInput()
  const description = useDescription(boardId, task.id)
  const save = useSetDescription(boardId, task.id)
  const [draft, setDraft] = useState<string | null>(null)
  const [draftVersion, setDraftVersion] = useState(0)
  // What the draft started from: a newer text someone else saved is no edit of ours.
  const [draftStart, setDraftStart] = useState('')
  // Still guarded while it saves, so a failed save is never closed over.
  useUnsaved(draft !== null && draft !== draftStart)
  const stale =
    save.error instanceof ApiError && save.error.code === 'stale_version'
  const tooLong = draft !== null && draft.length > MAX_DESCRIPTION
  const written = description.data?.markdown.trim() ?? ''

  const submit = (version: number) => {
    if (draft === null || draft.length > MAX_DESCRIPTION) return
    save.mutate(
      { markdown: draft, version },
      {
        onSuccess: (saved, edit) => {
          // Text typed back in the editor while this saved stays open for the next save.
          setDraft(current => (current === edit.markdown ? null : current))
          setDraftStart(edit.markdown)
          setDraftVersion(saved.version)
        }
      }
    )
  }
  // A change someone else saved meanwhile is overwritten only when asked.
  const leave = () => {
    if (!description.data || draft === null || save.isPending || stale) return
    if (draft === draftStart) setDraft(null)
    else submit(draftVersion)
  }

  return (
    <PanelSection title={t('task.description')}>
      {description.isError && (
        <Typography role="alert">{t('task.loadFailed')}</Typography>
      )}
      {description.data && draft === null && (
        <FieldArea>
          {written ? (
            <RichText markdown={description.data.markdown} />
          ) : (
            <Typography variant="body2" color="textSecondary">
              {editable ? t('task.addDescription') : t('task.noDescription')}
            </Typography>
          )}
          {editable && (
            <FieldButton
              popup="dialog"
              label={t('task.editDescription')}
              onClick={() => {
                setDraft(description.data.markdown)
                setDraftStart(description.data.markdown)
                setDraftVersion(description.data.version)
              }}
            />
          )}
        </FieldArea>
      )}
      {description.data && draft !== null && (
        <div role="group" aria-label={t('task.description')}>
          <RichTextEditor
            onLeave={leave}
            label={t('task.description')}
            initial={description.data.markdown}
            focusOnOpen
            placeholder={t('editor.descriptionPlaceholder')}
            labels={labels}
            minHeight={144}
            onChange={setDraft}
            linkPicker={drive.linkPicker}
            emoji={emojiInput.emoji}
            suggestions={[emojiInput.suggestions]}
          />
          {(save.isError || tooLong) && (
            <Typography
              role="alert"
              variant="body2"
              color="error"
              className="u-mt-half"
            >
              {tooLong
                ? t('task.descriptionTooLong')
                : stale
                  ? t('task.stale')
                  : t('task.saveFailed')}
            </Typography>
          )}
          {stale && (
            <div className="u-mt-half">
              <Button
                variant="text"
                size="small"
                onClick={() => {
                  save.reset()
                  setDraft(null)
                }}
              >
                {t('board.cancel')}
              </Button>
              <Button
                size="small"
                disabled={save.isPending || description.isFetching || tooLong}
                onClick={() => {
                  submit(description.data.version)
                }}
              >
                {t('board.save')}
              </Button>
            </div>
          )}
        </div>
      )}
      {drive.dialog}
    </PanelSection>
  )
}

function AddSubtask({
  task,
  boardId
}: {
  task: Task
  boardId: string
}): ReactElement {
  const { t } = useI18n()
  const create = useCreateTask(boardId)
  const [title, setTitle] = useState<string | null>(null)
  useUnsaved(Boolean(title?.trim()))
  const refocus = useRef(false)
  const close = () => {
    refocus.current = true
    setTitle(null)
    create.reset()
  }

  if (title === null) {
    return (
      <ChecklistAdd
        ref={(node: HTMLButtonElement | null) => {
          if (node && refocus.current) {
            refocus.current = false
            node.focus()
          }
        }}
        onClick={() => {
          setTitle('')
        }}
      >
        {t('task.addSubtask')}
      </ChecklistAdd>
    )
  }
  return (
    <form
      onSubmit={event => {
        event.preventDefault()
        create.mutate(
          { parentId: task.id, title: title.trim() },
          {
            onSuccess: () => {
              setTitle(open => (open === null ? null : ''))
            }
          }
        )
      }}
    >
      <TextField
        label={t('task.subtaskTitle')}
        value={title}
        onChange={event => {
          setTitle(event.target.value)
        }}
        onKeyDown={event => {
          if (event.key === 'Escape' && !event.nativeEvent.isComposing) close()
        }}
        size="small"
        fullWidth
        margin="dense"
        inputRef={focusOnMount}
        slotProps={{ htmlInput: { maxLength: MAX_TITLE } }}
      />
      {create.isError && (
        <Typography role="alert" variant="caption">
          {t('board.addFailed')}
        </Typography>
      )}
      <Inline>
        <Button
          type="submit"
          size="small"
          disabled={create.isPending || !title.trim()}
        >
          {t('board.add')}
        </Button>
        <Button variant="text" size="small" onClick={close}>
          {t('board.cancel')}
        </Button>
      </Inline>
    </form>
  )
}
