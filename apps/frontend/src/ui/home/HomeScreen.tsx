import { Button, Link, Typography } from '@linagora/twake-mui'
import { Plus } from '@linagora/twake-icons'
import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'

import type { AgendaTask } from '@/application/boards'
import {
  CountLinks,
  HomeColumns,
  HomeHeader,
  HomePanel,
  HomeSection,
  HomeStack
} from '@/ds/Home'
import { ActivityRow, HomeTaskRow } from '@/ds/HomeRows'
import { Icon } from '@/ds/Icon'
import { HomeIcon } from '@/ds/OutlineIcons'
import { PageMain } from '@/ds/PhoneShell'
import { CardGrid } from '@/ds/TileGrid'
import { displayName } from '@/domain/person'
import { listBoards } from '@/domain/boardList'
import { AgendaTaskPanel, useAgendaPanels } from '@/ui/agenda/AgendaTaskPanel'
import { BoardItem, useBoardName } from '@/ui/boards/BoardsScreen'
import { OriginContext, type Origin } from '@/ui/boards/Crumbs'
import { localToday, relativeMoment } from '@/ui/boards/dueLabel'
import { sentenceOf } from '@/ui/boards/Notifications'
import { PersonAvatar } from '@/ui/boards/PersonAvatar'
import { DueChip, PriorityChip } from '@/ui/boards/TaskFacts'
import { useI18n } from '@/ui/i18n/useI18n'
import { useAgenda } from '@/ui/queries/agenda'
import { useBoards } from '@/ui/queries/boards'
import { useProfileName } from '@/ui/queries/profile'
import {
  useMarkNotificationRead,
  useNotifications
} from '@/ui/queries/notifications'
import { useSession } from '@/ui/session/SessionGate'
import { useNewTaskParam } from '@/ui/shell/useNewTaskParam'
import { useDocumentTitle } from '@/ui/useDocumentTitle'

const UP_NEXT = 5
const ACTIVITY = 3
const BOARDS = 4

const isOpen = (task: AgendaTask): boolean =>
  task.completedAt === null && task.canceledAt === null

// The soonest due first, then the most urgent; undated tasks last.
function byNext(a: AgendaTask, b: AgendaTask): number {
  return (
    (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') ||
    (a.priority ?? 5) - (b.priority ?? 5)
  )
}

/** The person's day: their counts, what is next, what happened, their boards. */
export function HomeScreen(): ReactElement {
  const { t, lang } = useI18n()
  useDocumentTitle(t('home.title'))
  const { user } = useSession()
  const { openNewTask } = useNewTaskParam()
  const mine = useAgenda('mine')
  const today = mine.data?.today ?? localToday()
  const all = mine.data?.tasks ?? []
  const open = all.filter(isOpen)
  const next = [...open].sort(byNext).slice(0, UP_NEXT)
  // Its panel stays open when a change takes the task off the five.
  const panels = useAgendaPanels(all)
  const shown = all.find(task => panels.isOpen(task.key))
  const notifications = useNotifications()
  const markRead = useMarkNotificationRead()
  const origin: Origin = { icon: HomeIcon, label: t('home.title'), to: '/' }
  const boards = listBoards(
    (useBoards().data ?? []).filter(board => !board.archived)
  ).slice(0, BOARDS)
  const boardName = useBoardName()
  const fullName = useProfileName() ?? user.name
  const name =
    fullName || user.email
      ? displayName({ email: user.email ?? '', name: fullName }).split(' ')[0]
      : undefined

  return (
    <OriginContext value={origin}>
      <PageMain>
        {shown && <AgendaTaskPanel task={shown} />}
        <HomeStack>
          <HomeHeader
            date={new Intl.DateTimeFormat(lang, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              timeZone: 'UTC'
            }).format(new Date(`${today}T00:00:00Z`))}
            greeting={
              name ? t('home.greeting', { name }) : t('home.greetingAnonymous')
            }
            action={
              <Button
                variant="secondary"
                startIcon={<Icon icon={Plus} />}
                onClick={() => {
                  openNewTask({ assignToMe: true })
                }}
              >
                {t('boards.create')}
              </Button>
            }
          />
          <CountLinks
            label={t('home.counts')}
            linkComponent={RouterLink}
            counts={[
              {
                label: t('home.dueToday'),
                value: open.filter(task => task.dueDate === today).length,
                to: '/today'
              },
              {
                label: t('progress.overdue'),
                value: open.filter(
                  task => task.dueDate !== null && task.dueDate < today
                ).length,
                to: '/today',
                tone: 'error'
              },
              { label: t('home.assigned'), value: open.length, to: '/mine' },
              {
                label: t('home.waiting'),
                value: open.filter(task => task.blockers.length > 0).length,
                to: '/mine'
              }
            ]}
          />
          <HomeColumns>
            <HomePanel
              title={t('home.upNext')}
              more={{ label: t('agenda.mine'), to: '/mine' }}
              linkComponent={RouterLink}
            >
              {mine.isError && <EmptyLine text={t('agenda.loadFailed')} />}
              {mine.isSuccess && next.length === 0 && (
                <EmptyLine text={t('agenda.mineEmpty')} />
              )}
              {next.map(task => (
                <HomeTaskRow
                  key={task.id}
                  label={`${task.key} ${task.title}`}
                  title={
                    <Link
                      component="button"
                      color="textPrimary"
                      underline="hover"
                      onClick={() => {
                        panels.show(task.key)
                      }}
                    >
                      {task.title}
                    </Link>
                  }
                  taskKey={task.key}
                  board={boardName({ id: task.boardId, name: task.boardName })}
                  priority={
                    task.priority !== null && (
                      <PriorityChip priority={task.priority} />
                    )
                  }
                  due={<DueChip task={task} />}
                />
              ))}
            </HomePanel>
            <HomePanel
              title={t('home.activity')}
              more={{ label: t('notifications.title'), to: '/notifications' }}
              linkComponent={RouterLink}
            >
              {notifications.isSuccess && notifications.data.length === 0 && (
                <EmptyLine text={t('notifications.empty')} />
              )}
              {(notifications.data ?? [])
                .slice(0, ACTIVITY)
                .map(notification => (
                  <ActivityRow
                    key={notification.id}
                    avatar={
                      notification.actor && (
                        <PersonAvatar
                          size={32}
                          email={notification.actor.email}
                          name={notification.actor.name}
                          avatar={notification.actor.avatar}
                        />
                      )
                    }
                    who={
                      notification.actor
                        ? displayName(notification.actor)
                        : undefined
                    }
                    sentence={sentenceOf(notification, t, lang, boardName)}
                    task={
                      <Link
                        component={RouterLink}
                        to={`/boards/${notification.boardId}?task=${notification.key}`}
                        color="textPrimary"
                        underline="none"
                        onClick={() => {
                          if (notification.readAt === null)
                            markRead.mutate(notification.id)
                        }}
                      >
                        {notification.title}
                      </Link>
                    }
                    meta={`${notification.key} · ${boardName({
                      id: notification.boardId,
                      name: notification.boardName
                    })} · ${relativeMoment(new Date(notification.createdAt), t, lang)}`}
                  />
                ))}
            </HomePanel>
          </HomeColumns>
          {boards.length > 0 && (
            <HomeSection
              title={t('boards.title')}
              more={{ label: t('boards.allBoards'), to: '/boards' }}
              linkComponent={RouterLink}
            >
              <CardGrid label={t('boards.title')}>
                {boards.map(board => (
                  <BoardItem
                    key={board.id}
                    board={board}
                    heading="h3"
                    fresh={false}
                  />
                ))}
              </CardGrid>
            </HomeSection>
          )}
        </HomeStack>
      </PageMain>
    </OriginContext>
  )
}

function EmptyLine({ text }: { text: string }): ReactElement {
  return (
    <li className="u-ph-1 u-pv-1">
      <Typography variant="body2" color="textSecondary">
        {text}
      </Typography>
    </li>
  )
}
