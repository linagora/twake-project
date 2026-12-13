import { and, asc, eq, isNull } from 'drizzle-orm'
import type { Db } from '../../infra/db.ts'
import type { Identity } from '../auth/index.ts'
import {
  boards,
  checkRole,
  memberLooks,
  membersOf,
  projectMembers,
  roleOn,
  sections,
  settingsOfMember,
  taskAssignees,
  tasks
} from '../boards/index.ts'
import { userSettings } from '../settings/index.ts'
import { Refused, writeOrRefuse } from '../kernel/index.ts'

const cardPerson = (person: {
  userId: string
  email: string
  name: string | null
}) => ({ displayName: person.name ?? person.email, userId: person.userId })

// A task by the key its board shows, such as DES-12. Someone who cannot open
// the board learns nothing, not even that the board exists.
export function readTaskByKey(
  db: Db,
  identity: Identity,
  boardId: string,
  key: string
) {
  const cut = key.lastIndexOf('-')
  const number = Number(key.slice(cut + 1))
  return writeOrRefuse(db, identity, async tx => {
    const role = await roleOn(tx, identity.userId, boardId)
    const [task] =
      role && Number.isInteger(number)
        ? await tx
            .select({
              id: tasks.id,
              title: tasks.title,
              dueDate: tasks.dueDate,
              sectionId: tasks.sectionId,
              parentId: tasks.parentId,
              estimate: tasks.estimate,
              archivedAt: tasks.archivedAt,
              boardArchivedAt: boards.archivedAt,
              status: sections.name,
              category: sections.category,
              projectId: boards.projectId
            })
            .from(tasks)
            .innerJoin(boards, eq(boards.id, tasks.boardId))
            .leftJoin(sections, eq(sections.id, tasks.sectionId))
            .where(
              and(
                eq(tasks.boardId, boardId),
                eq(boards.keyPrefix, key.slice(0, cut)),
                eq(tasks.number, number),
                isNull(tasks.deletedAt)
              )
            )
        : []
    if (!task) throw new Refused('not_found')
    const people = await tx
      .select({
        userId: projectMembers.userId,
        email: projectMembers.email,
        name: memberLooks.name
      })
      .from(taskAssignees)
      .innerJoin(
        projectMembers,
        and(
          eq(projectMembers.userId, taskAssignees.userId),
          eq(projectMembers.projectId, task.projectId)
        )
      )
      .leftJoin(userSettings, settingsOfMember)
      .where(eq(taskAssignees.taskId, task.id))
      .orderBy(asc(projectMembers.email))
    const canEdit =
      role !== 'viewer' &&
      (!identity.searchOnly || identity.taskWrite) &&
      !task.archivedAt &&
      !task.boardArchivedAt
    return {
      key,
      title: task.title,
      status: task.status,
      done: task.category === 'completed',
      assignees: people.map(cardPerson),
      dueDate: task.dueDate,
      id: task.id,
      sectionId: task.sectionId,
      estimate: task.estimate,
      canEdit,
      canMove: canEdit && task.parentId === null
    }
  })
}

// What the card offers to an editor. The members are those setAssignees takes.
export function readTaskOptions(db: Db, identity: Identity, boardId: string) {
  return writeOrRefuse(db, identity, async tx => {
    await checkRole(tx, identity, boardId, 'editor')
    const [board] = await tx
      .select({ projectId: boards.projectId })
      .from(boards)
      .where(eq(boards.id, boardId))
    if (!board) throw new Refused('not_found')
    return {
      sections: await tx
        .select({ id: sections.id, name: sections.name })
        .from(sections)
        .where(eq(sections.boardId, boardId))
        .orderBy(asc(sections.position)),
      members: (await membersOf(tx, board)).map(cardPerson)
    }
  })
}
