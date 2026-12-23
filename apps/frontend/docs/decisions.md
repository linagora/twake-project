# Decisions

Decisions taken on @twake-tasks/frontend, oldest first. Append only: a decision that changes gets a new entry that replaces the old one and cites it. Entry format: the `twake-decisions` skill of [linagora/twake-guidelines](https://github.com/linagora/twake-guidelines/blob/main/skills/twake-decisions/SKILL.md).

Categories: UX, UI, Product, Architecture, Infra, Tech.

## 2026-11-24, [UX] My tasks offers quick actions on each task

- Decision: each task of My tasks, on a board the person can edit, offers to mark it done, push its due date by a day, and, once late, move it to today. A task in a section is done by moving to its board's first completed section; a board without one says so.
- Decided by: agent (issue [#856](https://github.com/linagora/twake-tasks/issues/856)), to be confirmed by Khaled Ferjani
- Why: asked through user feedback, to close or reschedule a task without opening it.
- Scope: My tasks only, not Today, Upcoming, filters or search. Moving a due date keeps its time and the gap to the deadline, as a drag on the calendar does.

## 2026-11-24, [Infra] Hidden source maps go to Sentry, not to browsers

- Decision: the build writes hidden source maps and Sentry debug ids. The release workflow uploads the maps to Sentry for the release, and the image leaves them out. The upload is skipped when the `SENTRY_AUTH_TOKEN` secret is absent.
- Decided by: Khaled Ferjani (issue [#913](https://github.com/linagora/twake-tasks/issues/913))
- Why: an event with minified frames only cannot be traced to a component.
- Scope: frontend releases only; pushes to main and pull requests upload nothing.

## 2026-11-24, [Architecture] Decisions log at the root for an app

- Decision: The app keeps one `docs/decisions.md` at the repo root for all its workspaces (`apps/backend`, `apps/frontend`, `packages/api-contract`, `e2e`); only a library monorepo, whose packages are published on their own, keeps one log per package.
- Decided by: Crash-- (CTO), comment on [linagora/twake-contacts-frontend#688](https://github.com/linagora/twake-contacts-frontend/pull/688), 2026-11-24
- Why: the workspaces of an app ship together as one product, so its decisions belong in one log.
- Scope: the whole repository.

## 2026-11-24, [Tech] Rslint lints and rs fmt formats, from the root rstack.config.mjs

- Decision: every workspace lints with `rs lint` and formats with `rs fmt` (rstack), both reading the root `rstack.config.mjs` through `--config`; ESLint and Prettier are gone, and the rules ESLint ran stay on, the React Compiler, TanStack Query and Vitest ones through their ESLint plugins.
- Decided by: agent, asked by Théo, to be confirmed by the maintainer.
- Why: the frontend lint drops from 38 s to 5 s and the backend one from 12 s to 1 s, with the same rules.
- Scope: every workspace; the frontend, @twake-tasks/backend, @twake-tasks/e2e and @twake-tasks/api-contract.

## 2026-11-26, [Architecture] One decisions log per side

- Decision: Replaces the decision of 2026-11-24, "Decisions log at the root for an app". The frontend keeps its decisions in `apps/frontend/docs/decisions.md` and the backend in `apps/backend/docs/decisions.md`, none at the repo root; a decision that touches both sides is written once, in the log of the main one, and names the other in its Scope line.
- Decided by: Crash-- (CTO), [linagora/twake-guidelines#89](https://github.com/linagora/twake-guidelines/pull/89)
- Why: the `twake-decisions` skill keeps one log per side in an app with a frontend and a backend.
- Scope: the whole repository, the backend included.

## 2026-11-27, [Product] Other apps create a task with the intent CREATE com.twake.tasks

- Decision: the frontend serves the cozy-stack intent `CREATE com.twake.tasks` on `/intents`: the data `{ title?, description? }` fills the new task form, and the client gets `{ id, key, title, url }` once the task is saved, or `null`. A text over the API's limit is cut to it. A task saved without all its details, then closed, is given to the client, never `null`. Closing a filled form still asks to confirm.
- Decided by: agent (ToM-Private#13, manual task creation from Twake Chat), to be confirmed by Khaled Ferjani; the doctype name `com.twake.tasks` by Khaled Ferjani on 2026-12-08
- Why: the person creates the task where the request was written, with the whole form; a `null` for a task that exists would make a duplicate.
- Scope: the manifest, the frontend's `/intents` page; no backend change. Twake Chat asks for `io.cozy.tasks` and has to move to `com.twake.tasks`.

## 2026-11-27, [Infra] Any app may frame the intents page unless a list narrows it

- Decision: `/intents` and `/intents/callback` answer `frame-ancestors *` by default, and `'self'` plus the hosts of `CSP_INTENT_FRAME_ANCESTORS` when it is set. The page itself refuses a frame the intent does not allow. It signs in with `prompt=none` in a hidden frame and never redirects to the SSO.
- Decided by: agent (ToM-Private#13), following Twake Calendar's intents page, confirmed by Khaled Ferjani on 2026-12-08
- Why: the apps that may ask differ by workplace, and cozy-stack states them in each intent.
- Scope: the frontend's nginx headers and sign-in.

## 2026-12-06, [Architecture] Sections are not learned by reading the whole board

- Decision: marking a task in a section done from My tasks sends `POST .../tasks/:taskId/complete`, and the server moves it to its board's first completed section in the transaction that locks the board, or answers `no_done_section`; the behaviour of "My tasks offers quick actions on each task" is unchanged. The New task dialog reads its board from the cache, which the live version keeps fresh, and passes the section it shows, `null` for none, so creating a task reads the board only when the dialog had not loaded it.
- Decided by: agent (issue "the web app reads a whole board to learn its sections", follow-up of [#944](https://github.com/linagora/twake-tasks/issues/944)), to be confirmed by Khaled Ferjani
- Why: each of these read every task of the board, 2.38 MB on average in the load test, to use only its sections, members and labels; the quick action also raced the board between its read and its move.
- Scope: My tasks quick actions, the New task dialog, `createTask`; on the backend, `completeTask` and the `no_done_section` refusal.

## 2026-12-06, [Architecture] The unread badge is counted by the server, not read from the list

- Decision: the navigation's unread badge reads `GET /notifications/unread-count`, the number of unread notifications among those the list shows, its 50 newest, so what the badge shows is unchanged. The list is read only by the notifications screen.
- Decided by: agent (issue "the web app counts unread notifications by reading the whole 50-item list", load test run 20261206-211442), to be confirmed by Khaled Ferjani
- Why: the badge, polled every 60 s in every tab and refreshed after each mark-read, read the whole list with its joins and quotes to count it: 2,332 of the 4,310 list reads of the run, and the list's statement was the largest SQL cost of the run (66 s).
- Scope: `useUnreadNotifications`, `BoardsApi.unreadCount`; on the backend, the `unread-count` route and `unreadCount` in the notifications store. Counting every unread notification, past the 50 listed, would change what the badge shows and is left open.

## 2026-12-07, [UX] A sub-task opened from a list closes back to the list

- Decision: a list (Today, Upcoming, My tasks, a search, a saved filter) draws the panel of the open task from the row of its outermost parent the list shows, and the task's sub-tasks open over it as on a board. A sub-task listed without its parent opens alone, and closing it goes back to the list with `?task=` removed.
- Decided by: agent (issue [#955](https://github.com/linagora/twake-tasks/issues/955)), to be confirmed by Khaled Ferjani
- Why: closing such a sub-task set `?task=` to a parent the list has no row for, so no panel showed and the URL kept it; a sub-task listed with its parent also opened twice.
- Scope: the panels of the lists only. Drawing the parents a list does not show, as a board does, is left open.

## 2026-12-07, [Product] Boards choose the fields of their tasks from Manage

- Decision: a Manage entry, first in the board's options menu (…), opens to its admins a dialog with three tabs; a header button was tried and dropped, to keep the header light. General holds the cover, moved out of the board menu (the boards list keeps its own cover entry). Fields sets, for each built-in field (assignees, labels, priority, dates, time tracking, dependencies, reminders), whether it is hidden, shown in the task details, or in the details and on the card; reminders never show on a card. It also creates custom fields of five types, checkbox, date, number (with an optional unit, like pts or €), single choice and multiple choice, each with the same display choice. The board filter offers every custom field that is not hidden: checked or not, any of the chosen options, or set or empty for dates and numbers; the URL keeps it. A hidden built-in field leaves the filter too. Columns picks what the head of a Kanban column shows: the number of tasks (the default), the total estimate, the total spent, the total of a number field (a buyer's budget per type of supply, story points), or nothing. Every task gets a Time tracking row, Spent and Estimate in days with at most two decimals. A hidden field keeps its values.
- Decided by: Benoit Tellier
- Why: teams track their own data on tasks and faked it with labels (issue FEAT-2 of the software factory); each board shows what its team uses.
- Scope: board header, task panel, cards, Kanban column heads, list cells; the Progress layout is left as it is until its own design is decided. In an embed, Manage opens on Fields, without the cover. Saved filters across boards ignore custom fields for now. On the backend, the routes of `boards/fields.ts`, see the backend log.

## 2026-12-07, [UX] A task nobody is assigned offers to assign yourself

- Decision: in the task panel, the Assignees row of a task nobody is assigned reads "Nobody — assign yourself", as GitHub does; the link assigns the reader in one click. It shows only to a member of the board who may edit the task, and goes away as soon as anyone is assigned.
- Decided by: Benoit Tellier
- Why: taking a task is the most frequent assignment, and the picker needed two clicks and a search for it.
- Scope: the task panel's Assignees row only; cards, lists and the New task dialog are unchanged.

## 2026-12-08, [Architecture] The task panel opens with its details request

- Decision: opening a task panel reads `GET /boards/:boardId/tasks/:taskId/details` once, and its description, comments, history, links, reminders and following come from that answer, the History tab included. Once it is read, a part reads again on its own route after a write or a board change. Each opening of a panel reads the details again.
- Decided by: agent (issue [#953](https://github.com/linagora/twake-tasks/issues/953)), applying "The task panel opens with one details request" of the backend log, to be confirmed by Khaled Ferjani
- Why: the panel sent five requests on opening, each its own transaction and pooled connection, and under load it failed when any one of them did.
- Scope: the task panel queries; the backend decision of 2026-11-24 in `apps/backend/docs/decisions.md`.

## 2026-12-08, [UI] The board page and the task panel follow the designers' layout

- Decision: the board's cover sits on the left of its header and fades out to the right; on a phone it spans the header. The text over it turns dark or light, whichever keeps 4.5:1 over the colors right behind it. Boards get an optional end date, set by an admin in Manage, General (in an embed too, without the cover); the progress bar shows in the header and the collapsed header only with one. The filter is an icon beside the view icons. The task panel's header has a "Mark as completed" toggle, which moves a task in a section to the first completed one and back to the first open one. The panel spans the window's height, over the top bar, and expanded it covers the whole window. The date picker shows the quick days, the calendar, "Add an hour", a repeat select (every day, week, month, year, or custom), "From the completion date", then the deadline and the duration behind "More options"; the New task dialog shares it. The Time tracking row reads its days as text, edited in a popover saved on Enter or on close, and shows on a board that hides the field once the task has days.
- Decided by: agent (issue [#994](https://github.com/linagora/twake-tasks/issues/994), the designers' Figma file), to be confirmed by Khaled Ferjani
- Why: the header, the panel and the picker match the design of the redesign epic; the end date says when a progress bar means something.
- Scope: board header, Manage, task panel, date picker, New task dialog. On the backend, `boards.end_date` and `PUT /boards/:boardId/end-date`, admins only.

## 2026-12-08, [UI] The New task dialog shows every property at once

- Decision: the New task dialog follows the designers' frame: Board and Section pickers in its header with Template and the close button at the other end, then the title, the description editor and the Assignees, Labels, Dates, Reminders and Priority rows, all visible with no "Add details" step. Each row shows its value as text with an add or edit button that opens its picker; Priority, which the design leaves out, takes the same shape. The footer holds a "Create another" switch, Cancel and Create. The section reads as text when the board offers no choice, and the "In board · section" summary is gone, the header saying it.
- Decided by: agent (issue [#995](https://github.com/linagora/twake-tasks/issues/995)), applying the designers' Figma frame, to be confirmed by Khaled Ferjani
- Why: the design shows the destination and every property at once, so a task is set up without unfolding a second step.
- Scope: `NewTaskDialog`, in the app, the embed and the intents page.

## 2026-12-08, [UI] The notifications page follows the designers' layout

- Decision: the notifications list keeps to 780 px and groups by the day it was received, "Today" and "Earlier", each folded and unfolded from its header. A blue dot marks an unread notification, in place of the bold title and the tinted avatar. A row reads the sentence, then the task's title, the quoted comment of a mention, then the task key and the time. The board name and the reason badge on the avatar leave the row: the key names the board, and the sentence the reason. "Mark all as read" is a tonal button, with the settings gear beside it.
- Decided by: agent (issue [#997](https://github.com/linagora/twake-tasks/issues/997), the designers' Figma file), to be confirmed by Khaled Ferjani
- Why: the page matches the design of the redesign epic.
- Scope: the notifications page only; the navigation's unread badge is unchanged.

## 2026-12-08, [UI] Saved filters show as cards and are edited in a dialog

- Decision: the Filters page lists saved filters as cards, three a row on a wide screen, each with the number of tasks it finds and one chip per criterion (the criterion's name read to a screen reader only). Edit and delete show on hover or focus, the star too until the filter is pinned. New filter and Edit open a dialog: the name as a title field, the text search, then one property row per criterion, as in the task panel: Status, Completed (once Done), Assignee, Priority, Label, Due, then the Board, Section and Created by rows the design leaves out. The dialog gives the focus back to the button that opened it, a new or edited filter's link takes it once saved. The search placeholder reads "The task contains…", since the criterion also matches the key, the description and comments.
- Decided by: agent (issue [#998](https://github.com/linagora/twake-tasks/issues/998), the designers' Figma file), to be confirmed by Khaled Ferjani
- Why: the page and the form match the design of the redesign epic.
- Scope: the Filters page and the Edit filter button of a filter's page. The count comes with the list of filters, see the backend log.

## 2026-12-08, [UI] Today, Upcoming and My tasks list their tasks as a table

- Decision: Today, Upcoming, My tasks and a saved filter's list show each task as a table row: title, key, board, sub-tasks done out of all, priority, due date and assignees, with labels and "Sub-task of" after the title. On a phone the facts wrap under the title. Groups fold, and are named "Late", then "Today · 8 Dec" or "Thursday · 10 Dec", then "No date"; a day group has a "+" that opens the New task dialog due that day (assigned to me on My tasks). Upcoming and My tasks have a "New task" button at the top right. My tasks shows four cards (open, late, today, this week, the week ending on Sunday, a late task counted only as late), groups by due date, board or priority, the choice kept on the device, and "Show completed (n)" adds the tasks completed in the last 30 days. Its quick actions show on hover or focus, and always on a screen without hover. Search keeps its list.
- Decided by: agent (issue [#996](https://github.com/linagora/twake-tasks/issues/996)), applying the designers' Figma frames, to be confirmed by Khaled Ferjani
- Why: the design shows these lists as tables with day groups and summary cards, so a task's facts line up from one row to the next.
- Scope: `AgendaScreen`, `ds/TaskTable`. On the backend, `subtasks` on listed tasks and the completed tasks of `/my-tasks`, see the backend log.

## 2026-12-08, [UI] Settings show one tab at a time

- Decision: the settings page shows Notifications, Calendar feed and Templates as tabs, one at a time; the address hash names the tab, so `/settings#notifications` from the emails still opens it. Notifications is a table of events with an "In app" and an "Email" switch and a line describing each event; one email frequency for every email sits under it. The calendar feed keeps its name until the designers confirm "Agenda stream". With no template, quick starts (Monthly report, New member arrival, Meeting preparation) open a new template with that title. A template's schedule picks its repeat in a row of pills (every day, week, month, or year, which the design leaves out), the weekdays as toggles with "Business days" and "All" shortcuts, and its end as "Never" or "On a date", which then needs a date. The due date rule, "If the previous task is still open", "Working days only" and "Paused" fold under "Advanced", open when one of them is set.
- Decided by: agent (issue [#1000](https://github.com/linagora/twake-tasks/issues/1000), the designers' Figma file), to be confirmed by Khaled Ferjani
- Why: the settings and the template schedule match the design of the redesign epic.
- Scope: the settings page and the schedule of the template dialog; the template cards are unchanged.

## 2026-12-08, [UI] The boards list has Favorites and All boards, and a phone's board header fits one line

- Decision: the boards page lists the starred boards under "Favorites", then the others under "All boards", led by the create card; Favorites shows only once a board is starred. Archives leaves the phone's page header and stays in the drawer. On a phone, the board header reads back (to where the board was opened from), the board's icon, its name over its project, then star, search, Share and the board menu; search opens the filter bar on its text field. The view icons sit under it at the left, the filter at the right. The members and the role chip leave the phone header, Share listing the members. An embed keeps its header.
- Decided by: agent (issue [#1001](https://github.com/linagora/twake-tasks/issues/1001), the designers' Figma frames), to be confirmed by Khaled Ferjani
- Why: the boards list and the phone board header match the design of the redesign epic.
- Scope: `BoardsScreen`, `BoardHeader` and `ds/BoardHero` below the `sm` breakpoint; the board menu, which the design leaves out, stays after Share.

## 2026-12-08, [UI] The boards home has sections, and the sidebar a Recent list and a Bin

- Decision: the boards page has a subtitle, a "Create" button beside the title, and two sections, "Favorites" then "All boards", the create card leading the second. A card draws its progress bar only when the board has an end date, and a "N for you" chip after its open count. With no board, the empty state reads "Create your first board". The sidebar lists Filters above Notifications, then "Recent", the last 5 boards opened on this device, then the favorites with the board icon, then Archives, Settings and Bin in one group. Bin lists the trash of every active board the person can edit, grouped by board, each task with Restore; deleting a task for good stays in the board's own trash.
- Decided by: agent (issue [#992](https://github.com/linagora/twake-tasks/issues/992), the designers' Figma file), to be confirmed by Khaled Ferjani
- Why: the boards page and the sidebar match the design of the redesign epic.
- Scope: `BoardsScreen`, `AppShell`, the `/bin` page. Recent is kept in the browser, like the boards marked new. Deleted boards join the Bin with #999. The counts and end date come with the boards list, see the backend log. Archives keeps one grid until #999.

## 2026-12-08, [UX] The embedded view tells Twake Space when its page has scrolled

- Decision: framed in Twake Space, the embedded view reports whether its page has left its top, from the window, and reports its top again when it goes away. Space folds its header on a phone while it has.
- Decided by: agent (issue [#1003](https://github.com/linagora/twake-tasks/issues/1003)), to be confirmed by Khaled Ferjani
- Why: the embedded view grows the frame's page rather than scrolling in an element of its own, so the window's scroll is the one the person sees.
- Scope: the embed layout, its project and board pages. A task panel or a dialog scrolls in its own drawer over the page and is not reported.

## 2026-12-08, [UX] The board page redesign keeps what the page offered

- Decision: replaces, in "The board page and the task panel follow the designers' layout" (2026-12-08), the sentence "The panel spans the window's height, over the top bar, and expanded it covers the whole window", an agent choice issue [#994](https://github.com/linagora/twake-tasks/issues/994) did not ask for. An open task spans from the top bar to the bottom of the window; expanded, it stops at the sidebar. The account menu, the search, the app switcher and the sidebar stay in reach while a task is open. The board header counts the tasks in progress beside the open ones, with or without an end date. The filter icon shows the number of criteria in use as a badge, and its tooltip names it even while it is disabled. "From the completion date" can be ticked as soon as the task has a due date, before a repeat is picked, as before #994.
- Decided by: Khaled Ferjani (epic [#1002](https://github.com/linagora/twake-tasks/issues/1002)): the redesign improves the design without removing features; the account, search and app switcher stay in reach, the expanded panel stops at the sidebar, and the in-progress count stays visible without an end date. Starting the peek under the top bar, so that the account on the right stays in reach, is the agent's reading, to be confirmed by Khaled Ferjani.
- Why: the redesign hid the number of active filters, the in-progress count of boards without an end date, and the top bar and sidebar while a task was open.
- Scope: `AppFrame`, `SidePanel`, `FilterBar`, the board header numbers and the repeat fields of the date picker.

## 2026-12-08, [UI] The New task dialog says what the old summary said, in its rows

- Decision: amends the decision of 2026-12-08, "The New task dialog shows every property at once", which stays in force but for this. Every property shows at once, with no "Add details" step. A section that cannot be picked shows as a Section row with its folder icon, the first of the properties; a section picker in the header carries the same icon. The Dates row says "Today" or "Tomorrow" for those days, and its button, the date popover and the row all say "Dates". The person creating the task reads "(you)" after their name in Assignees. The Priority button says the priority set, and its menu checks it. The title field is named "Task title", as its placeholder reads. The dialog keeps no visible title, as in the designers' frame, and is named "Create a task".
- Decided by: Khaled Ferjani for every property at once and for keeping every feature of the dialog; agent for where each one now shows, to be confirmed by Khaled Ferjani
- Why: the redesign improves the dialog without dropping what it said before: the relative due day, that the task is assigned to you, and what the section and priority values are.
- Scope: `NewTaskDialog`, in the app, the embed and the intents page.

## 2026-12-08, [UX] The notifications redesign keeps what the page offered

- Decision: replaces, in "The notifications page follows the designers' layout" (2026-12-08), the sentence "The board name and the reason badge on the avatar leave the row: the key names the board, and the sentence the reason", an agent choice issue [#997](https://github.com/linagora/twake-tasks/issues/997) did not ask for. The key is the board's short code, not its name, and the sentence of a followed task's change does not say it is followed. A row's last line reads the task key, the board name and the time. The actor's avatar carries the reason badge again, named for screen readers. Within Today and Earlier, unread notifications come first, and the page header says how many are unread beside "Mark all as read". Each group is a region named by its heading, as are the sections of a board's list view.
- Decided by: Khaled Ferjani (epic [#1002](https://github.com/linagora/twake-tasks/issues/1002)): the redesign improves the design without removing features. Listing unread first within a day and the "N unread" text in the header, in place of the former "New" group, are the agent's reading, to be confirmed by Khaled Ferjani.
- Why: the redesign dropped the board name, the reason badge, the unread group with its count and the named regions of the groups.
- Scope: the notifications page and `ListSection`.

## 2026-12-08, [UI] The create board dialog follows the Figma layout

- Decision: the dialog opens with an intro line, a round icon button beside the board name, the task prefix in a short field under it, and "Starting point": Empty, Kanban, Sprint and Launch, each with its sections as a hint, then the board templates. Kanban is picked first, so a board made without a choice keeps To do, In progress and Done. Labels sit above their fields, and Cancel and "Create board" close it in a footer. There is no "Who can see it" choice: a board stays visible to its project's members. A board's emoji takes the place of its initials or cover on its card and phone header, and an admin changes or removes it under General in the board's settings.
- Decided by: agent (issue [#993](https://github.com/linagora/twake-tasks/issues/993), the designers' Figma file), to be confirmed by Khaled Ferjani
- Why: the dialog matches the design of the redesign epic; the presets and the icon come with the backend decision of the same day.
- Scope: `NewBoardDialog`, the copy dialog sharing it, `BoardIcon`, `ManageBoardDialog`.

## 2026-12-08, [UX] The saved filters redesign keeps what the page offered

- Decision: replaces, in "Saved filters show as cards and are edited in a dialog" (2026-12-08), "the criterion's name read to a screen reader only" and "the name as a title field, the text search, then one property row per criterion", agent choices issue [#998](https://github.com/linagora/twake-tasks/issues/998) did not ask for. Each chip shows its criterion's name, muted, before the value ("Assignee: Me"). The cards sit under a "Saved filters" heading with their number. The text criterion is a "Contains" property row, the first of the rows. Closing the dialog with changes, by Escape, a click outside, Close or Cancel, asks before throwing them away. Cancelling the form a board's "Save as filter" opened gives the focus to New filter.
- Decided by: Khaled Ferjani (epic [#1002](https://github.com/linagora/twake-tasks/issues/1002)): the redesign improves the design without removing features. Asking before discarding, as the New task dialog does, and the "Contains" row are the agent's reading, to be confirmed by Khaled Ferjani.
- Why: the redesign hid the criterion names, the count of saved filters and the label of the text field, and a click outside the dialog lost the criteria picked.
- Scope: `FiltersScreen`, `ds/FilterCard`, and the Edit filter dialog of a filter's page.

## 2026-12-08, [UI] Archives restores or deletes its boards in bulk, and the Bin lists deleted boards

- Decision: Archives shows its breadcrumb from Boards, and "Restore all" and "Delete all" beside it, each asking first in a dialog with an icon over its title; both act on the archived boards the person administers and hide when there are none. The menu of an archived card offers Restore and Delete; Delete asks, then moves the board to the Bin. The menu of an archived board's page says Restore too, in place of "Unarchive board". The Bin lists "Deleted boards" above the trashed tasks, the boards of the projects the person administers, each with its emoji or cover, Restore and Delete for good, the latter asking first.
- Decided by: agent (issue [#999](https://github.com/linagora/twake-tasks/issues/999), the designers' Figma frames), to be confirmed by Khaled Ferjani
- Why: the archives page and its dialogs match the design of the redesign epic. The design's "delete permanently" wording is replaced by a move to the Bin, as the issue decides.
- Scope: `BoardsScreen` on `/archives`, `BoardCardMenu`, the `/bin` page, `ConfirmDialog` (an optional icon and primary tone). The routes are in the backend log of the same day.

## 2026-12-08, [UX] The settings redesign keeps what the schedule offered

- Decision: replaces, in "Settings show one tab at a time" (2026-12-08), the sentence "The due date rule, "If the previous task is still open", "Working days only" and "Paused" fold under "Advanced", open when one of them is set", an agent choice issue [#1000](https://github.com/linagora/twake-tasks/issues/1000) did not ask for. Only the due date rule and "If the previous task is still open" fold under "Advanced", open when one of them is set. "Working days only" shows after the repeat fields, and "Paused" after the end, before "Advanced", as before #1000. Clicking the "Automatic creation" title turns the schedule on or off. The repeat and the end are rows of toggle buttons, one pressed, not tabs. The assignment notification is named "Assigned to me or unassigned" again, as the unsubscribe page shows it without its description.
- Decided by: Khaled Ferjani (epic [#1002](https://github.com/linagora/twake-tasks/issues/1002)): the redesign improves the design without removing features. Where each control now sits is the agent's reading, to be confirmed by Khaled Ferjani.
- Why: the fold hid working days and pausing, so saving a schedule paused by its author or board resumed it with no visible way to keep it paused.
- Scope: the schedule of the template dialog, `ds/ScheduleBox`, the notification kind names in English.

## 2026-12-09, [UI] The filter icon says its count beside it, not in a badge

- Decision: replaces, in "The board page redesign keeps what the page offered" (2026-12-08), the sentence "The filter icon shows the number of criteria in use as a badge". While criteria are in use, the filter button widens into a tinted pill with the icon and their number, in the button's own color; no badge sits on the icon.
- Decided by: Khaled Ferjani, in chat, 2026-12-09: the badge was a questionable choice the designers' frame does not show.
- Why: the designers' frame shows a tinted filter icon with no badge, and the number stays visible while the filter bar is closed.
- Scope: `FilterButton` in `ds/FilterBar`, on board pages.

## 2026-12-09, [UX] The phone board header redesign keeps what the header offered

- Decision: replaces, in "The boards list has Favorites and All boards, and a phone's board header fits one line" (2026-12-08), "Archives leaves the phone's page header and stays in the drawer" and "The members and the role chip leave the phone header, Share listing the members", agent choices issue [#1001](https://github.com/linagora/twake-tasks/issues/1001) did not ask for. Below the `lg` breakpoint, the boards page header has an Archives button beside Create. On a phone, the role chip, with its hint, and the member avatars follow the board's numbers, over the views. The phone's title row is the page's breadcrumb, a navigation landmark, and shows the same back, icon and name while the board loads. The star keeps its place while the boards list loads.
- Decided by: Khaled Ferjani (epic [#1002](https://github.com/linagora/twake-tasks/issues/1002)): the redesign improves the design without removing features. Placing the people beside the numbers is the agent's reading, to be confirmed by Khaled Ferjani.
- Why: the redesign hid the person's role, its hint and the members on a phone, the Archives shortcut on tablets and phones, and the breadcrumb landmark of the phone header.
- Scope: `BoardsScreen`, `BoardHeader`, `BoardScreen`, `ds/BoardHero` and `ds/PhoneTitle`.

## 2026-12-09, [UX] The boards home redesign keeps what the cards and the sidebar offered

- Decision: replaces, in "The boards home has sections, and the sidebar a Recent list and a Bin" (2026-12-08), "Archives, Settings and Bin in one group", an agent choice issue [#992](https://github.com/linagora/twake-tasks/issues/992) did not ask for. A card with tasks and no end date shows its done count as text in the bar's place ("5 of 8 tasks done"); the bar still shows only with an end date. Archives, Settings and Bin stay under one divider, each in its own named list ("Archived boards", "Settings", "Bin"). A board opened in the embed neither joins nor leaves Recent.
- Decided by: Khaled Ferjani (epic [#1002](https://github.com/linagora/twake-tasks/issues/1002)): the redesign improves the design without removing features. The done count as text in the bar's place is the agent's reading, to be confirmed by Khaled Ferjani.
- Why: without an end date a card no longer said how many tasks were done, the sidebar lists lost their names, and a board of another project opened in the embed dropped out of Recent although the app still opens it.
- Scope: `BoardsScreen` (and Archives), `AppShell`, `ds/AppFrame` `SidebarShelves`, `BoardScreen`.

## 2026-12-09, [UI] A visual pass against the Figma frames

- Decision: a page's subtitle sits right under its title, in the header beside its actions. The create task dialog draws its title as plain text, its description without a frame, the formatting toolbar under the text with Write and Markdown at its end, and Template as a select like the board and section ones. A board card's footer keeps its open count whole. The sidebar scrolls without a scrollbar, so its buttons keep their width. On a phone, the task panel's "Mark as completed" shows its check alone, its name kept for screen readers. A deleted board's row in the Bin says when it was deleted once, as "Deleted … ago".
- Decided by: Khaled Ferjani in chat (every redesigned screen is checked against its Figma frame; no widget the design does not have).
- Why: the subtitle stood a strip below its title, the dialog's boxed title, framed editor and blue Template button were not the design's, the card cut "10 open" short, the sidebar's scrollbar narrowed it on long pages, the phone panel's button covered the task key, and the Bin row showed the same date twice.
- Scope: `PageCrumbs` and the pages that had a subtitle, `NewTaskDialog`, `TemplatePicker`, `ds/RichText`, `ds/TileGrid`, `ds/AppFrame`, `ds/SidePanel` `DoneToggle`, `ds/BoardRows`, `BinnedBoards`.

## 2026-12-09, [UX] The Bin deletes trashed tasks for good

- Decision: replaces, in "The boards home has sections, and the sidebar a Recent list and a Bin" (2026-12-08), "deleting a task for good stays in the board's own trash". On the Bin, the admins of a board get Delete for good on each of its tasks and Empty trash beside its name, each asking first, as in the board's own trash.
- Decided by: Khaled Ferjani in chat, keeping this change (epic [#1002](https://github.com/linagora/twake-tasks/issues/1002))
- Why: the Bin gathers every board's trash, so it offers what each trash offers.
- Scope: the `/bin` page. The action column of `ds/ShelfList` widens so Restore and Delete for good fit side by side, on each board's trash too.

## 2026-12-09, [UI] Board cards show no progress

- Decision: replaces, in "The boards home has sections, and the sidebar a Recent list and a Bin" (2026-12-08), "A card draws its progress bar only when the board has an end date", and, in "The boards home redesign keeps what the cards and the sidebar offered" (2026-12-09), the done count shown as text in the bar's place. A board card shows no progress, neither bar nor count; it keeps its open and late counts.
- Decided by: Khaled Ferjani in chat, keeping the product owner's pull request [#1006](https://github.com/linagora/twake-tasks/pull/1006)
- Why: the product owner asked for cards without progress; a board's progress stays in its own header and Progress layout.
- Scope: `BoardsScreen`, `ds/TileGrid` `BoardCard`.

## 2026-12-08, [Product] A Gantt layout plans a roadmap from the board

- Decision: a Gantt layout comes between List and Calendar, as GitHub Projects' roadmap. Its rows are the board's tasks, grouped by column in the board's order (done tasks after the open ones of their column), each a bar from its due date to its deadline; a task with only one of them covers that day, one with none has an empty row. The toolbar offers Earlier, Today and Later, and a scale, Month, Quarter or Year, which each person keeps per board on their device. Dragging a bar moves its due date and its deadline together; dragging an edge moves only the due date or the deadline, never past the other; drawing a range along an empty row gives the task both. From the keyboard, the arrows move a bar by a day, with Shift its deadline and with Alt its due date. A bar shows, in one line, the title then the facts the board shows on its cards: blocked, labels as dots, priority, assignees; a short bar shows them after it. No start date is added: the due date is when the work is planned, the deadline when it must be over, as the calendar already moves them together.
- Decided by: Benoit Tellier
- Why: to plan a roadmap directly in Twake Tasks rather than in another tool.
- Scope: board layouts only, not saved filters or My tasks. Dependencies drawn as arrows, working days and moving the tasks that depend on a moved one are left for later. On the backend, `board_layout` gains `gantt`, before `calendar`.

## 2026-12-08, [UX] A task is added to a column from the Gantt, with its dates drawn

- Decision: on a board the person can edit, the title row of each column of the Gantt layout ends with a + that opens a row at the end of the column: its title is typed on the start side, and its dates drawn along the row, before or after. Enter creates the task in that column, with the drawn range as its due date and deadline, then empties the row and keeps it open for the next task; Escape closes it. A folded column unfolds. Without a range, the task is created without dates and its row can be drawn on later.
- Decided by: Benoit Tellier
- Why: to fill a roadmap without leaving the Gantt layout.
- Scope: the Gantt layout only; the other details of the task (assignees, labels, priority) are set from its panel, as for a task added from a Kanban column.

## 2026-12-09, [UI] The sidebar takes the designers' icons and names, and a page title keeps its place

- Decision: the sidebar's Boards entry is named "All boards" and Upcoming "Future", as are their page titles, breadcrumbs and shortcut help; the URLs stay `/` and `/upcoming`. All boards and every board the sidebar lists (under All boards, in Recent and in Favorites) show the designers' board icon, a check circle in a rounded square, which twake-icons lacks and the app draws from the frame; Future shows twake-icons' calendar with its grid of days, and Settings its outlined gear. The Recent and Favorites titles take the caption type in the secondary text colour, with 16px around them as in the frame, and the divider before Archives 24px. A page's title row has the same padding with or without actions, so that the title sits at the same height on every page; from md up, in the frame, a title alone fills the 72px strip as one with a subtitle does, while phones and the embed keep their compact headers. The boards page, now titled "All boards", names the section of the boards that are not favorites "Boards", and the embed names its list of boards "All boards", as its breadcrumb. All boards keeps its fold arrow beside the +, which the frame does not show.
- Decided by: agent, from the designers' feedback on the sidebar (Figma frame 84:5736 of the TwakeProject file), to be confirmed by Khaled Ferjani. Keeping the fold arrow follows the rule that the redesign removes no feature (epic [#1002](https://github.com/linagora/twake-tasks/issues/1002)). The frame's "All Board" and "Favorite" are read as "All boards" and "Favorites".
- Why: the sidebar's icons, names and section titles did not match the design, and the title moved down by 8px on pages with actions, such as Upcoming next to Today.
- Scope: `AppShell`, `ds/AppFrame` (`SidebarNav`, `SidebarSection`, `SidebarShelves`), `ds/CrumbBar` `CrumbRow` (every page header, the embed's too), `Crumbs`, `Shortcuts`, `BoardsScreen`, `Embed`, the name of Upcoming in every locale. The board search results keep "Boards"; the toasts saying a board is "back in Boards" keep their wording.

## 2026-12-09, [UI] The page keeps room for its scrollbar, so switching a board's layout moves nothing

- Decision: the frame's scrolling area always keeps the room of its scrollbar, scrolled or not. A Gantt or a calendar that fits the window, and a page that runs past it, put the header, the layout buttons and the content at the same place.
- Decided by: agent, from Khaled Ferjani's report on dev, to be confirmed by Khaled Ferjani
- Why: the Gantt, and the calendar on a tall window, fit the window and scroll inside their own box, so the page's scrollbar went away and everything on the right moved by its width when switching from Kanban or List.
- Scope: `ds/AppFrame`, every page of the frame. With scrollbars that overlay the content, as on phones and in macOS by default, the room is nil and nothing changes. A page that fits shows an empty strip where the bar would be. The embed grows its frame's page and is unchanged.

## 2026-12-09, [Product] A task has a start date, and the Gantt draws it to the due date

- Decision: replaces, in "A Gantt layout plans a roadmap from the board" (2026-12-08), the bar "from its due date to its deadline", the drags and keys on the due date and the deadline, and "No start date is added", and, in "A task is added to a column from the Gantt, with its dates drawn" (2026-12-08), "its due date and deadline". A task gets an optional start date, never after its due date. A Gantt bar runs from the start date to the due date; a task with only one of them covers that day. The deadline is a diamond on its own day, red once past while the task is open, and widens the timeline; the due date never goes past it. Dragging a bar, its arrow keys, and moving a task on the calendar or from My tasks move the start date, the due date and the deadline together; an edge or Shift moves only the due date, stopping at the deadline, and the other edge or Alt only the start date. A range drawn on an empty row, or for a task added from a column, sets the start date and the due date. The task panel's date picker shows the start date first under "More options", the date summary reads "Starts …", the history logs it, and the CSV export has a Start date column. A bar is late, red, once its due date is past. Tasks planned before this change keep their dates: no migration turns their due date into a start date.
- Decided by: Benoit Tellier in chat
- Why: with the due date as a bar's start, a task under way since a past day counted as late everywhere else (the board's late count, Today, My tasks), as the due date is when a task must be done.
- Scope: `application/timeline`, `application/reschedule`, the Gantt layout, `Dates`, `History`, `boardCsv`. Bulk edits and the import set no start date; a bulk due date before a task's start date is refused for that task, as one past its deadline. On the backend, `tasks.start_date`, see its log.

## 2026-12-09, [UX] The rows of the Gantt are moved by a grip, as the cards of the board

- Decision: on a board the person can edit, each open task's row of the Gantt layout has a grip before its name, shown on hover or focus and always on a screen without hover. Dragging the grip moves the task among the rows of its column, or into another column, in the board's order the Kanban and the List show too; a folded column takes the tasks dropped on its title. From the keyboard, Space or Enter on the grip picks the row up, the arrows move it, Space or Enter drops it and Escape gives up, as for a card. The bar keeps its own drags for the dates. A done task outside any section stays after the others, and a viewer gets no grip.
- Decided by: Benoit Tellier in chat
- Why: the rows were in the board's order with no way to change it from the Gantt, so a roadmap could not be laid out as a cascade once tasks were planned or shifted.
- Scope: `GanttLayout`, `GanttTaskRow`, `ds/Gantt` (`GanttRow`, `GanttGrip`, `GanttSection`), `ds/Sortable` (`SortableGanttRow`, `DropGanttSection`), and `BoardColumns`, which drags the Gantt's rows with the same `BoardDrag` as the board and the list. Alt with the up and down arrows, proposed in chat, was left for dnd-kit's own pick up, drop and arrows on the grip, as the other layouts do.

## 2026-12-09, [UX] A task added while the board is filtered takes what the filter names

- Decision: a task added from a column of the board, the list or the Gantt while the board's filter is on gets, once created, every criterion of the filter that names one value it can take: that label, that person (`me` too), that priority, due today for "Today", that option of a single or multiple choice field, a ticked checkbox. A criterion with several values ("Calendar or Mail") leaves the choice to the person, and the text, "Nobody", "No date", "Late", "This week", and "set" or "empty" give nothing, nor does a value the board no longer has. When they cannot be set, the task stays, without them, and an alert says so. A task drawn on the Gantt gets its dates with them.
- Decided by: Benoit Tellier in chat
- Why: a task added under the "Calendar" filter came without the Calendar label, so it had to be labelled by hand right after, though it stayed in sight.
- Scope: `filterDetails` (the rule), `useShownTasks`, `useCreateTask` and `AddTask`, `BoardGantt`. The New task dialog, quick add, sub-tasks and the saved filters' pages are left as they were. A task still stays in sight until the filter changes, matching or not.

## 2026-12-09, [UI] The Gantt fills the page down to its bottom, so the page shows one scrollbar

- Decision: the Gantt's box is as tall as the room from its top to the bottom of the page's scrolling area, less what the page holds under it, measured in the page and measured again when the window, the header above it or the page's scroll change. A long board scrolls in the Gantt alone; the page does not scroll too. Under 320px of room the Gantt keeps 320px and the page scrolls, as before.
- Decided by: Benoit Tellier in chat, from a report on production (two scrollbars on the right of a Gantt with many tasks)
- Why: the box's height was the window's less a fixed 308px, which only held for the header it was measured with: opening the filter bar, or a taller header, pushed the Gantt past the page, which then scrolled with a second bar beside the Gantt's.
- Scope: `ds/Gantt` `GanttFrame` and the new `ds/useRoomToBottom`. The embed, which has no scrolling area of its own, keeps the window's height less 308px.

## 2026-12-10, [Product] Custom fields take a text, a percent, a link, people and a task

- Decision: adds to "Boards choose the fields of their tasks" five types of custom field, offered from the plainest: text, one line of 200 characters at most, without control characters or marks that turn the text around; percent, a whole number from 0 to 100 shown with a bar; link, an https address with a host (an IP address or a single-label host included: nothing fetches it), without credentials or spaces, kept with its host in punycode and opened in a new tab without referrer, checked again before it becomes a link; people, up to 20 people who need not be on the board, picked among those the person can see, each removable; task, one task of any board the writer can open, other than itself. A task field never shows on a card, and the panel shows its task as the dependencies do, without key or title for a reader who cannot open its board, or once it is archived or in the bin. On a card, a text shows its first 40 characters, a link its host, people their names. The filter offers set or empty for each. Choosing people notifies no one and does not make them follow the task.
- Decided by: Benoit Tellier in chat
- Why: boards asked for fields such as reviewers, a related task across projects, or a link to a specification, which the five first types could not hold. "Blocked by" stays a dependency: a task field blocks nothing, draws nothing in the Gantt, and checks no cycle.
- Scope: `CustomFieldDialog`, `FieldSettings`, `CustomFields`, `CustomFieldTexts`, `CustomFieldPickers`, `CustomFieldChips`, the task panel; on the backend, see "Text, percent, link, people and task values", which this entry is the main one of. The column heads sum number fields only; saved filters across boards still ignore custom fields.

## 2026-12-11, [UI] The board header shows its progress bar without an end date

- Decision: replaces, in "The board page and the task panel follow the designers' layout" (2026-12-08), "the progress bar shows in the header and the collapsed header only with one". A board with counted tasks shows its progress bar in the header, and the bar with its done share in the collapsed header, with or without an end date.
- Decided by: Khaled Ferjani in chat (Claude Code session), 2026-12-11, from epic [#1002](https://github.com/linagora/twake-tasks/issues/1002): the redesign improves the design without removing features
- Why: before the redesign every board with tasks showed its bar; the end date only gated it through an agent choice.
- Scope: the board header and its collapsed header. Board cards still show no progress ("Board cards show no progress", 2026-12-09).

## 2026-12-14, [Tech] Tests run on two workers outside CI

- Decision: the frontend and backend test runs use two workers unless `CI` is set; CI keeps one worker per core.
- Decided by: Khaled Ferjani in chat (Claude Code session), 2026-12-14
- Why: `npm run check` runs the whole suite, and one worker per core loads a developer machine until it stops responding.
- Scope: `apps/frontend` and `apps/backend` test configs. A run can still pass `--maxWorkers` to override.

## 2026-12-14, [UX] The board filter offers labels only when there is one to pick

- Decision: the board filter bar shows the Label criterion only while the board has a label, or while the filter still picks one (a link or a saved filter naming a deleted label), so it can be removed. It appears with the first label and leaves with the last.
- Decided by: agent (issue [#1066](https://github.com/linagora/twake-tasks/issues/1066)), to be confirmed by Khaled Ferjani
- Why: on a board without labels the criterion opened an empty menu.
- Scope: `BoardFilterBar`. The other criteria keep showing whatever their options.

## 2026-12-14, [UI] Every edit action shows the outlined pencil

- Decision: every edit and rename action shows the outlined pencil of the designers' task panel, which twake-icons lacks: its `Pen` is filled. The app draws it in `ds/EditIcon` from Material's `edit_outlined`, and lint refuses an import of twake-icons' `Pen`.
- Decided by: issue [#1067](https://github.com/linagora/twake-tasks/issues/1067) and the designers' Dates row (Figma node 45:8864 of the TwakeProject file)
- Why: the filled pen did not match the design, and the app mixed it with outlined icons in the same rows.
- Scope: the task panel's property rows and description, comments, the New task dialog, template, label, section, field and filter editors, the board and board card menus, the board settings and the avatar picker.

## 2026-12-14, [UI] The notification settings take the designers' type, icons and spacing

- Decision: the settings section titles take the h5 type and the table headers subtitle2, "Event" in the primary text colour and the switch columns in the secondary one; the active settings tab is bold. Each event shows the frame's outlined icon, 16px drawn in a 20px box in the secondary text colour, centred on its name in the primary text colour and its description in the secondary one. The switches and their column headers are centred, and 24px separates the header's divider from the first event. The email frequency select has 16px corners. The chevron of the select keeps its size, which the frame shows as in the app. The frame's other changes (an "Invitations are always sent immediately" row with switches, the comments event moved under "Email frequency") are left out: issue [#1058](https://github.com/linagora/twake-tasks/issues/1058) asks for styling and to keep the events as they are.
- Decided by: agent (issue [#1058](https://github.com/linagora/twake-tasks/issues/1058), Figma frame 5:12 of the TwakeProject file), to be confirmed by Khaled Ferjani
- Why: the notification settings did not match the design's typography, icons and spacing.
- Scope: `ds/SettingsSection` (also the Templates tab's title and the tabs), `ds/NotificationKindIcons`, `NotificationSettings`.

## 2026-12-14, [UI] Settings tabs fit their row instead of scrolling

- Decision: the settings tabs no longer scroll sideways, and the chosen tab's shadow spills out of the grey row. Each tab takes the width of its label, with tighter padding on a phone; a row still too wide for the screen shortens its labels with an ellipsis. The chosen tab's label is semibold (`subtitle2`), as in the design library's tab.
- Decided by: agent (issue [#1057](https://github.com/linagora/twake-tasks/issues/1057)), to be confirmed by Khaled Ferjani
- Why: a scrolling row clips what overflows it, which cut the chosen tab's shadow into a hard edge. With two tabs left, the row fits a 360 px screen in every locale; only German at 320 px shortens its labels.
- Scope: the settings tabs only. A third tab would need the row checked on a phone again.

## 2026-12-14, [UI] The templates empty state draws a 100 px illustration

- Decision: the empty state of Settings, Templates draws its illustration as a 100 px tile with a 60 px icon, centred, 16 px above the title, as twake-mui's own illustrated empty state.
- Decided by: agent (issue [#1059](https://github.com/linagora/twake-tasks/issues/1059)), to be confirmed by Khaled Ferjani
- Why: the issue asks for 100 × 100 px there; at 160 px the illustration outweighs a state that sits in a section of the page.
- Scope: Settings, Templates only. The full page empty states (boards, archives, bin, agenda, filters) keep their 160 px illustration.

## 2026-12-14, [UX] The templates empty state offers no quick starts

- Decision: with no template, the Templates tab shows its empty state with no suggestion buttons; "New template" stays the way to make one. This replaces the quick starts of "Settings show one tab at a time" (2026-12-08).
- Decided by: the designers (issue [#1060](https://github.com/linagora/twake-tasks/issues/1060)), applied by an agent, to be confirmed by Khaled Ferjani
- Why: the quick starts only filled the title, and the designers ask to remove them unless they open a complete template; the Figma frame still shows them.
- Scope: the Templates tab of the settings page.

## 2026-12-14, [UI] The sidebar names its boards entry "Boards" and sets nested entries one step in

- Decision: replaces, in "The sidebar takes the designers' icons and names, and a page title keeps its place" (2026-12-09), "the sidebar's Boards entry is named All boards" and "All boards keeps its fold arrow beside the +". The sidebar entry is named "Boards" ("Tableaux" in French, the boards title in every locale). Its fold arrow sits 4px after its name and the + at the right end of the row; the name ends with an ellipsis before either is pushed out. Filters places its fold arrow the same way. A board under Boards and a favourite filter under Filters sit 16px in from their parent, not twake-mui's secondary 32px.
- Decided by: Swann (designer), issue [#1061](https://github.com/linagora/twake-tasks/issues/1061). Keeping the boards page title, breadcrumb, shortcut help and embed list as "All boards" is the agent's reading of an issue that names the sidebar only, to be confirmed by Khaled Ferjani.
- Why: nested entries sat two levels in, wasting width, and a long boards name in some languages ran under the arrow and the +.
- Scope: `AppShell` (`BoardsNav`, `FiltersNav`), `ds/SidebarNavItems`.

## 2026-12-14, [UI] The create card sits on the page background

- Decision: the boards page's "Create a board" card takes the `background.default` color instead of the primary tint, with a 16px plus in its white icon box, its title in `text.primary` and its hint in `text.secondary`. It keeps the height and radius of the board cards, and dark mode follows the same tokens.
- Decided by: issue [#1062](https://github.com/linagora/twake-tasks/issues/1062), from the designers' Figma file (TwakeProject, "board" frame)
- Why: the blue tint stood out from the board cards, where the design shows a neutral grey card.
- Scope: `CreateCard` in `ds/TileGrid`, used by `BoardsScreen` only.

## 2026-12-14, [UX] A board card's menu edits its name and its icon

- Decision: the card menu's "Rename board" becomes "Edit board". Its dialog lays out as the new board dialog: the icon button beside the name. The icon picker of the new board dialog, the edit board dialog and the board settings first offers emoji for projects and teamwork (📋 🚀 🎯 💼 🎨 💻 📅 📊 💡 🛠️ 📁 👥), then the usual ones, and keeps the search. Once an icon is picked, the new and edit board pickers offer "Remove the icon" under the grid; a board without one shows its initials again. The task prefix field of the new board dialog is the small size, and both dialogs keep 24px under their last field.
- Decided by: agent (issue [#1063](https://github.com/linagora/twake-tasks/issues/1063)), to be confirmed by Khaled Ferjani
- Why: the icon picked at creation could only change from the board's settings, and the default emoji were reactions, not project markers.
- Scope: `BoardCardMenu`, `BoardIconButton`, `EmojiPicker`, `NewBoardDialog`, the icon row of `ManageBoard`. The board header's inline rename stays a rename. The picker has no emoji categories.

## 2026-12-14, [UI] Below lg, the boards page is titled Boards and its floating button creates a board

- Decision: replaces, in "The phone board header redesign keeps what the header offered" (2026-12-09), "Below the `lg` breakpoint, the boards page header has an Archives button beside Create". Below lg, the menu and the search sit on their own row under the top bar, the search filling it. The boards page is titled "Boards", without its subtitle, Create, Archives or the "Create a board" card, and lists the boards that are not favorites under "All boards"; on a phone the page keeps the breadcrumb's 16px margins. Its floating + creates a board; on every other page it still creates a task. The menu drawer starts with a "Boards" title and a + that creates a task, in place of the sidebar's Create button. On a touch screen a board card's menu sits right of its star. Wide screens are unchanged.
- Decided by: Swann Maillard, issue [#1064](https://github.com/linagora/twake-tasks/issues/1064), Figma TwakeProject frames 92-71 and 104-6701
- Why: the phone page repeated the actions the drawer and the floating button already gave, and its header, margins and card controls did not match the mobile design.
- Scope: `AppShell`, `BoardsScreen`, `ds/PhoneShell`, `ds/TileGrid`. Archives stays in the drawer. The unstarred star stays on a phone card (the frame shows none), since the card's menu cannot star a board. The board page header already matched frames 104-7062 and 104-8091.

## 2026-12-14, [UI] A page's empty state is centered, with a 100 px tile

- Decision: the empty state of Boards, Archives, Bin, Today, Future, My tasks, Filters, a saved filter and Notifications is the design's tile, a 100 px white icon on a grey square, 16 px above its title, centered across and down the room the page leaves under its header. Boards and Notifications, which had a small round badge, take the tile too.
- Decided by: agent (issue [#1053](https://github.com/linagora/twake-tasks/issues/1053)), from the Notifications frame of the TwakeProject Figma file, to be confirmed by Khaled Ferjani
- Why: the tile was 160 px and sat near the top of the page, out of step with the design and from one page to the next.
- Scope: `EmptyState` with `illustrated`, `AppFrame`. The small states inside cards, dialogs, settings and the embed keep their round badge and place.

## 2026-12-14, [UI] The Notifications empty state draws the designed bell

- Decision: with no notification, the page's empty state tile holds the filled white bell exported from Figma, in place of the bell icon.
- Decided by: issue [#1054](https://github.com/linagora/twake-tasks/issues/1054), from the TwakeSpace Figma illustration (node 1753:53653)
- Why: the round blue bell read as a plain icon, not the designed illustration.
- Scope: the Notifications page only. The tile and its place come from "A page's empty state is centered, with a 100 px tile".

## 2026-12-14, [UI] A board card's open count gives way to its footer action

- Decision: refines "A board card's footer keeps its open count whole" (2026-12-09). The count stays whole while the row has room; when it does not, the footer action and the members keep their width and the count ends in an ellipsis, as the Archives card of the design does. The footer action is drawn as text, without the button's side padding, as in the design.
- Decided by: agent (issue [#1056](https://github.com/linagora/twake-tasks/issues/1056)), to be confirmed by Khaled Ferjani
- Why: a long count, such as "Aucune tâche ouverte", ran under the Unarchive button on a narrow card, and "Archivierung aufheben" wrapped onto two lines.
- Scope: `BoardCard` in `TileGrid`. The "for you" chip still shrinks before the count.

## 2026-12-14, [UI] The Bin takes the layout of Archives

- Decision: replaces, in "Archives restores or deletes its boards in bulk, and the Bin lists deleted boards" (2026-12-08), the Bin's rows of deleted boards. The Bin's breadcrumb starts from Boards, as Archives does, with "Restore all" and "Delete all" beside it; both act on the deleted boards only, ask first, and hide when there are none. "Delete all" deletes them for good. The 30-day notice sits under the header. Deleted boards show as board cards under "Deleted boards", each with Restore and Delete for good; the trashed tasks stay listed by board below. A deleted board's card cuts its open count short before its actions, as "A board card's open count gives way to its footer action" does for Archives.
- Decided by: agent (issue [#1055](https://github.com/linagora/twake-tasks/issues/1055)), to be confirmed by Khaled Ferjani
- Why: the issue asks for one layout on both pages.
- Scope: the `/bin` page, `BinnedBoards`, `ArchivesActions`, `ds/TileGrid` `BoardCard`. `ds/BoardRows` is removed, the Bin was its only user.

## 2026-12-14, [UI] The description toolbar groups the link, Drive and emoji buttons

- Decision: in every task description editor (the create task dialog, the task panel on the board and the full task page) and in comments, the Twake Drive and emoji buttons sit right after the link button, in the same group, with no separator before the emoji. Each toolbar button shows the name of its action as a tooltip on hover. On a narrow screen the buttons wrap onto a second row instead of running past the edge. Image upload, also asked in the issue, is left out until where the file is stored and who can read it are decided.
- Decided by: issue [#1071](https://github.com/linagora/twake-tasks/issues/1071), from its design images; image upload put on hold by Khaled Ferjani
- Why: the create task dialog had neither button, and the buttons named their action to screen readers only.
- Scope: `ds/RichTextToolbar`, `NewTaskDialog`. The template dialog keeps its toolbar without Drive and emoji. The create task form another app opens through an intent offers emoji but not Drive, whose own intent has not been tried from inside one.

## 2026-12-15, [UI] Text and icons take the twake-mui tokens of the redesign

- Decision: a property row's label and icon are in `text.primary` at weight 500; an empty value ("None", an empty select) and the row's add or edit button are in `text.secondary`. Every small "+" beside a title or a value is `ds/AddButton`: a grey 16px glyph in a 32px button, which a touch screen widens to 44px. Select chevrons and the search magnifier are in `text.secondary`. A selected card or list row takes `action.selected`, the primary tint staying for a highlighted one. Menus and property rows draw outlined icons: twake-icons' outlined variant when it has one (`FolderOutlined`, `Setting`, `ClockOutline`, `Profile`, `Link`), else Material's outlined path in `ds/OutlineIcons` (person add, checked box); lint refuses the filled `Folder`, `Gear`, `Hourglass`, `PersonAdd` and `Settings`.
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1104](https://github.com/linagora/twake-project/issues/1104)
- Why: with one text colour everywhere, labels, empty values and actions competed for attention, and the screens drifted from Drive and the other Twake apps.
- Scope: `ds/theme`, `ds/AddButton`, `ds/OutlineIcons`, `ds/SidePanel`, `ds/Columns`, `ds/ListView`, `ds/SearchBar`, the task panel, the create task and template dialogs, the card, board and bulk menus, the field settings and the sidebar. Colours come from the palette, so dark mode follows the twake-mui dark scheme.

## 2026-12-15, [UI] Picked tasks show twake-mui's ActionsBar, as Twake Drive does

- Decision: replaces the floating bar at the bottom of the page. Picking tasks shows twake-mui's `ActionsBar`: the count, the actions and a close button. From `md` up it takes the place of the board header's second row (progress, numbers, filter and views), dark in both schemes; below `md` it docks at the bottom, with its icon and caption actions (Move to, Assign, Labels, Others) and the floating add button hidden. Delete is the last action, in the error colour, after a separator.
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1105](https://github.com/linagora/twake-project/issues/1105)
- Why: selecting works the same way across Twake apps, and the bar no longer covers the last rows.
- Scope: desktop and mobile, the board and list layouts of a board. Archives and the Bin keep their own bulk actions.

## 2026-12-15, [UX] A full page task fills the window, and a phone's task header stays light

- Decision: replaces, in "The board page redesign keeps what the page offered" (2026-12-08), the placement of an open task. From `md` up, the peek runs from the top of the window to the bottom, over the top bar, and the full page covers the whole window, top bar and sidebar included, with its content in a centred 800 px column beside the properties. Below `md` the task stays under the top bar, and its header keeps the back arrow, the breadcrumb, Complete (its short label) and the task's menu; Follow and Copy link lead that menu, which a viewer now gets too. Header icons stay twake-icons' outlined ones (eye, link, dots, cross).
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1107](https://github.com/linagora/twake-project/issues/1107)
- Why: a full page task that keeps the app bar and sidebar is not a focus mode, and a phone header with every action visible runs out of room.
- Scope: `AppFrame`, `SidePanel`, the task panel on boards, archives and agenda pages. The embedded task (drawer) follows the same header rule by window width.

## 2026-12-15, [UI] Gantt bars without an edge, a centred calendar header, weeks from Monday

- Decision: a Gantt bar shows its span by its light background alone, with no coloured left edge. The calendar header has Today between the previous and next buttons on the left, the period centred, and Month/Week on the right, on one line on a phone too; there the period is 14 px with a short month ("Dec 2026"), and the toggles sit closer. A period too long for the line sends Month/Week to the next one rather than being cut. The Gantt keeps its title after the buttons, and on a phone shows the same buttons with Today written. Calendars, the Gantt, the progress chart and the date pickers start the week on Monday, whatever the language.
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1108](https://github.com/linagora/twake-project/issues/1108)
- Why: the edge repeated what the background already showed, and the header did not fit small screens.
- Scope: `ds/GanttBar`, `ds/Calendar` `CalendarToolbar`, `ds/dayjsLocales`, the board's calendar and Gantt. A person's own first day of the week comes with the settings issue, [#1109](https://github.com/linagora/twake-project/issues/1109).

## 2026-12-15, [UI] Settings opens on a General tab with the first day of the week

- Decision: Settings has three tabs, General, Notifications and Templates, and `/settings` with no hash opens General; `#notifications` still opens Notifications from the emails. General has a Calendar section with one "First day of the week" select: Monday (the default, whatever the language), Sunday or Saturday, named in the app's language. The month and week calendars, the Gantt's weeks, the weekly chart of Progress and every date picker start their weeks on it, and the "This week" count of My tasks ends the day before it. The choice is kept on the device, as the My tasks grouping is, not on the server. Replaces, in "The notification settings take the designers' type, icons and spacing" (2026-12-14), the 16px corners of the email frequency select: both selects take the library's small size and its corners, 280px wide, the whole line on a phone. Section hints and event names take `body2`. On a phone the tabs fill the row, the page lines up with its title, and the notification events sit flush with the section title with a divider between each, the "In app" and "Email" switches in 56px columns.
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1109](https://github.com/linagora/twake-project/issues/1109); keeping the choice on the device by agent, to be confirmed by Khaled Ferjani
- Why: weeks started on the language's first day (Sunday in English) and European users expect Monday; on a phone the boxed table wasted width and wrapped every label.
- Scope: `ds/firstDay`, `ds/Pickers`, `ds/SettingsSection`, `SettingsScreen`, `GeneralSettings`, `NotificationSettings`, the calendar, Gantt and Progress layouts, the My tasks stats. A schedule's weekday toggles keep their order. At 360px the three tabs shorten their labels with an ellipsis.

## 2026-12-15, [UX] Search opens a palette over the page, and takes the phone's top bar

- Decision: replaces the app bar's search field and the list of results that hung from it. The app bar shows a search button drawn as a field, with "Ctrl K" ("⌘ K" on a Mac). It, Ctrl K or Cmd K (from anywhere, a field included, single-key shortcuts on or off) and `/` open a palette over the page: the field, the chips Everything, Tasks, Boards and Include done (off by default), then up to five boards, five tasks and the actions ("Create task “…”", which opens the create dialog with that title, and "Go to" each page whose name matches), then "See all results". That opens `/search` with the same filters (`kind`, `status=open` unless done tasks are included); the results page adds Everything, Tasks and Boards before its All, Open and Done, and opened from it the palette starts from its search. Below `lg` the search is the page: the search button opens `/search`, whose top bar is a back button and the field, searching as one types; back returns to the page the search was opened from.
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1110](https://github.com/linagora/twake-project/issues/1110). Agent choices, to be confirmed: the results page keeps All, Open and Done rather than Include done, so that done tasks alone stay findable; the footer leaves out the design's "Ctrl Enter to open beside the list" and "Type > for actions", which no feature backs; with nothing typed, the palette lists the pages to go to.
- Why: a search that always leaves the page loses where the person was, and on a phone a field stacked under the top bar takes height from the results.
- Scope: `ds/CommandPalette`, `ds/SearchBar` `SearchButton`, `ds/PhoneShell` `PhoneSearchHeader`, `ds/CrumbBar` (an empty strip takes no height), `AppShell`, `Shortcuts`, `SearchScreen`, `SearchScope`, `useNewTaskParam` (`&title=`).

## 2026-12-15, [UI] The boards home opens on a Late and Today section

- Decision: above Favorites, the boards home shows a bordered section of the tasks the Today page lists (late ones, then those due today), with "Late" and its count in the error colour and "Today · <date>" ("Today" on a phone) with a grey count. A group with no task is left out, and with no task at all the section is not drawn. Its header folds it to one line, which then ends with the first task's title and how many more; the folded state is kept on the device. A row opens the task over the page. On a desktop a row lines up title, key, board, priority and due date; on a phone the priority and due date go under the title with the key and board, and the assignees at the end.
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1111](https://github.com/linagora/twake-project/issues/1111); keeping the folded state on the device by agent, to be confirmed by Khaled Ferjani
- Why: late and due today tasks are spread across boards, and the home shows them in one place.
- Scope: `ds/DueList`, `BoardsScreen`. It reads the Today agenda, so it lists the same tasks as the Today page. The phone design's "N tasks need you today" subtitle is not part of it.

## 2026-12-15, [UI] The board's covers sit four to a row under short hints

- Decision: in the board's settings, General, the end date reads "Shows board progress in the header." and the icon "Replaces the board's initials." The covers sit four to a row, 4:3, 12px apart, the Color and "From my computer" tiles with a 20px palette and upload icon. A settings row's icon takes the primary text colour; its value takes it too once set, the secondary one while empty ("None"), and its pencil the secondary one.
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1112](https://github.com/linagora/twake-project/issues/1112). Agent choice, to be confirmed: below `sm` the covers sit three to a row, as four cut their names short on a phone.
- Why: the long hints and the three wide tiles made the dialog harder to scan.
- Scope: `ds/Pictures`, `ds/SettingsTable` `SettingsValue`, `ManageBoardDialog`, `BackgroundPicker` (the cover dialog of the boards list too).

## 2026-12-15, [Tech] The selection bar tells screen readers what its buttons open and how many tasks are picked

- Decision: adds to "Picked tasks show twake-mui's ActionsBar, as Twake Drive does" (2026-12-15). A bar button that opens a popup says so with `aria-haspopup` (`menu` for Move to, Priority and the more button, Others on a phone, `dialog` for Assign, Labels and Due date) and `aria-expanded` while it is open. A hidden status region repeats the bar's count ("3 selected") so it is read out as it changes. The fix lives in our `SelectionBar`, not in twake-mui, which keeps the more menu's state to itself: the bar follows the clicks and keys that open and close it.
- Decided by: agent (issue [#1105](https://github.com/linagora/twake-project/issues/1105)), to be confirmed by Khaled Ferjani
- Why: a screen reader user heard neither the count change nor that a button opens a menu.
- Scope: `ds/SelectionBar`, `BulkActions`. Actions inside the more menu do not carry `aria-haspopup`.

## 2026-12-15, [UI] The Bin takes the layout of Archives

- Decision: replaces, in "Archives restores or deletes its boards in bulk, and the Bin lists deleted boards" (2026-12-08), "Delete all" on Archives and the Bin's board cards, and in "The Bin deletes trashed tasks for good" (2026-12-09), "Empty trash beside its name". On a wide screen, Archives lists its boards as rows (icon, name over project, open tasks), each board the person administers with a check box; picked rows show the selection bar with Restore and Move to bin, the latter asking first. Its header offers "Restore all" and "Move all to bin". The Bin lists its deleted boards and each board's trashed tasks as rows with check boxes, the selection bar offering Restore and, when every picked item may be deleted for good, Delete for good, which asks first. Its header offers "Restore all" (everything in the Bin) and "Empty bin" ("Empty all" on a phone), which deletes for good the deleted boards and the trash of the boards the person administers, after asking. On a phone the rows of the Bin and of a board's bin are cards, without check boxes, and Archives keeps its cards. English says "bin" everywhere, never "trash".
- Decided by: Swann Maillard, approved redesign of 2026-12-15, issue [#1106](https://github.com/linagora/twake-project/issues/1106). Agent choices, to be confirmed by Khaled Ferjani: a deleted board's row shows no time left and the subtitle speaks of tasks only, since nothing purges a deleted board on its own (backend log, 2026-12-08); Archives shows no archive date, which the boards list does not carry; restoring from the selection bar does not ask first.
- Why: the Bin and Archives hold the same kind of items, so they share one layout and one set of bulk actions, and clearing either no longer takes one item at a time.
- Scope: `ds/ShelfList` (check boxes, selected rows, board rows, phone cards), `ds/BoardIcon` (a size), `BoardsScreen` on `/archives`, `ArchivedBoards`, `ArchivesActions`, the `/bin` page, `BinActions`, `useBinChange`, the English texts.

## 2026-12-15, [Product] The first day of the week follows the person

- Decision: replaces, in "Settings opens on a General tab with the first day of the week" (2026-12-15), "The choice is kept on the device, as the My tasks grouping is, not on the server". The first day of the week is kept on the Tasks server with the person's other Tasks settings and read on every device; Monday stays the default for someone who never chose. The app waits for it, as for the Twake Workplace settings, before it shows a page. A first day this browser kept is sent to the server once, the next time the app loads, then dropped from the browser, as it is after any save from the select. It replaces a day the server already held. A failed save puts the select back and says so.
- Decided by: Khaled Ferjani in chat; sending the browser's day over the server's by agent, to be confirmed by Khaled Ferjani
- Why: kept in the browser, the choice did not follow the person to another device and was lost when site data was cleared.
- Scope: `useGeneralSettings`, `GeneralSettings`, `FollowSettings`, `ds/Pickers` (the first day is a prop), the calendar, Gantt and Progress layouts, the My tasks stats; `ds/firstDay` is gone. The backend entry of the same day.

## 2026-12-15, [Product] A browser's old first day never replaces the server's

- Decision: replaces, in "The first day of the week follows the person" (2026-12-15), "It replaces a day the server already held". A first day this browser kept is sent to the server only when the server holds none for the person; when it holds one, the browser's day is dropped and the server's is shown. Monday stays the day shown to someone who never chose.
- Decided by: Khaled Ferjani in chat, issue [#1130](https://github.com/linagora/twake-project/issues/1130)
- Why: a stale day left in one browser overwrote the day the person had picked on another device.
- Scope: `useGeneralSettings`; the backend entry "The server says when no first day was picked" of the same day.

## 2026-12-16, [UI] The phone bar is one row, and the phone boards home follows the phone design

- Decision: below lg, the app bar is one 48px row: the Twake Workplace logo, the menu button, the search and the avatar; in Twake Workplace the platform bar holds the same row, its help and apps buttons hidden. On a phone the boards home's subtitle says how many tasks need the person today (none when there are none), each board card shows its share of done tasks as a bar and fits its own height, and the late chip sits beside "For you". A due chip of a task due today says "Today".
- Decided by: Swann Maillard, approved phone design of 2026-12-15, issue [#1103](https://github.com/linagora/twake-project/issues/1103); applied by agent
- Why: the phone screens did not match the approved phone design: the bar took two rows and the home page lacked the day's count and the progress.
- Scope: `ds/TopBar` (the bar pieces moved out of `ds/AppFrame`), `ds/PhoneShell`, `ds/TileGrid` `BoardCard`, `AppShell`, `PlatformBar`, `BoardsScreen`, `TaskFacts` `DueChip`, the `boards.dueToday` text.

## 2026-12-16, [UI] New task takes the whole phone screen, and the phone menu follows the phone design

- Decision: below lg, New task opens full screen with its title on the first row and the board and section picks stacked at the top of the form, rather than in the toolbar. The side panel lays its fields out in rows from 360px wide. The phone menu's entries are 44px tall, the current page's entry is in the text color on its grey, and a count is a pill at the end of its row.
- Decided by: Swann Maillard, approved phone design of 2026-12-15, issue [#1103](https://github.com/linagora/twake-project/issues/1103); applied by agent
- Why: on a phone the dialog left little room to write, and the menu's entries were small to tap.
- Scope: `NewTaskDialog`, `ds/SidePanel` (the row width), `ds/PhoneShell` `MenuDrawer`.

## 2026-12-16, [UI] A phone's board header keeps only share and the menu

- Decision: on a phone, the board header shows back, the board, an icon-only Share and the board's menu. The star and Search the board move to the top of that menu, the star in every layout, search where the board can be filtered. The numbers become one card: the share done, its bar, then the late count. The layouts are picked from a "Kanban ▾" button opening a menu of the layouts, named, in place of the row of icons.
- Decided by: Swann Maillard, approved phone design of 2026-12-15, issue [#1103](https://github.com/linagora/twake-project/issues/1103); applied by agent
- Why: the phone header held five buttons and five layout icons on one line, more than a phone's width.
- Scope: `BoardHeader`, `PhoneBoardHeader` (its own star and search are gone), `BoardMenu`, `HeroBoardNumbers` `PhoneNumbers`, `ds/HeroNumbers` `PhoneProgressCard`, `ds/PageHeader` `ViewMenuButton`, `LayoutSwitch`.

## 2026-12-16, [UI] A phone's task page docks its comment box

- Decision: below md, a task opened in its board leads with its board and key ("‹ Launch plan › LCH-1"), not the page it came from, and its Complete button is outlined. The comment box is docked at the bottom of the screen as one line, a formatting button and "Write a comment…"; tapping either opens the full editor in the dock, which closes again once the comment is sent. The page keeps room under its end for the dock, open or not.
- Decided by: Swann Maillard, approved phone design of 2026-12-15, issue [#1103](https://github.com/linagora/twake-project/issues/1103); applied by agent
- Why: the full editor at the end of the page was out of reach while reading the task, and the breadcrumb did not fit a phone's width.
- Scope: `TaskPanel`, `TaskBreadcrumb`, `Comments`, `ds/DockedComposer`, `ds/SidePanel` `DoneToggle`.

## 2026-12-16, [UI] Feedback is a menu entry, not a floating button

- Decision: "Give us feedback" is an entry of the platform bar's help menu, as in Twake Space, of the account menu when the app runs without the platform bar, and of the menu drawer on a phone, whose bar has no help menu. The floating "Something wrong?" button is gone. Each opening builds a new form in the language and theme of the app, and one form is open at a time.
- Decided by: Khaled Ferjani, 2026-12-16; applied by agent
- Why: the floating button covered the page and moved on a phone to leave room for the new task button; the bar is where the platform's apps offer help.
- Scope: `PlatformBar` (twake-bar 1.4 `helpItems`), `AccountMenu`, `ShelfLinks`, `useFeedback`, `FeedbackWidget.open`, the Sentry adapter.

## 2026-12-16, [UI] The "+" beside Boards is as small as the "+" of Create

- Decision: the sidebar's "+" that creates a board is a 12px glyph in an xsmall button, the size of the "+" of Create and of the fold arrow beside it.
- Decided by: Swann Maillard, 2026-12-16; applied by agent
- Why: at 16px it drew more attention than Create, the sidebar's main action.
- Scope: `ds/AddButton` `dense`, `BoardsNav`.

## 2026-12-16, [UI] Today, Future and My tasks follow the phone design

- Decision: in a narrow table, each group is a bordered card, and each task leads with a circle that marks it done, then its title, a "KEY · Board" line and a row of its labels, priority, due date and sub-tasks, its people at the end of the first line. Wide tables keep their columns. Future's spans and My tasks' grouping are a segmented control across the page below lg, where New task gives way to the floating button. My tasks' four counts stay on one row, the late one in red. The pages' content lines up with their title, 16px in, below sm.
- Decided by: Swann Maillard, approved phone design of 2026-12-15, issue [#1103](https://github.com/linagora/twake-project/issues/1103); applied by agent
- Why: the rows read as a desktop table squeezed to a phone's width, and the page's content sat further in than its title.
- Scope: `ds/TaskTable` (`TaskTableRow`, `TaskTableGroup`, `CompleteCircle`), `ds/StatCards`, `ds/PageHeader` `SegmentedToggleGroup`, `ds/PhoneShell` `PageMain`, `AgendaScreen`, `QuickComplete`; `PageMain` also in Search, Notifications, Archives and Not found.

## 2026-12-16, [UI] Archives, Bin, Filters, Search and Not found follow the phone design

- Decision: below lg, Archives and Bin are titled alone, without the breadcrumb, and their actions take a row of their own, Restore all at its start and the bin action at its end; Filters' New filter sits at the start of that row. A phone's search lists everything, without the Everything, Tasks and Boards choice, and filters on grey chips, the chosen one tinted blue. Not found shows the large illustrated tile.
- Decided by: Swann Maillard, approved phone design of 2026-12-15, issue [#1103](https://github.com/linagora/twake-project/issues/1103); applied by agent
- Why: the breadcrumb repeated the menu drawer's entry, and the right-aligned actions read as an afterthought on a phone's width.
- Scope: `ds/PageHeader` `SpreadActions` and `ChipToggleGroup`, `BoardsScreen`, `ArchivesActions`, `BinScreen`, `FiltersScreen`, `ScopeBar`, `NotFoundScreen`.

## 2026-12-16, [UI] A dialog's one-line fields are 44 px high

- Decision: the one-line fields of a dialog, under their label or in its top bar, and the Template button beside them, are 44 px high, below the theme's 56 px (medium) and 48 px (small). The task prefix of a new board spans the form's width, as the other fields. As on the approved New board design, a field's label is 14 px, its hint 12 px and upright, fields stand 20 px apart, and the icon picker beside the name is a 72 px circle.
- Decided by: Swann Maillard, review of the New board and New task dialogs on 2026-12-16; applied by agent
- Why: the theme's heights read as too large in a dialog, and a short field alone on its row looked unfinished.
- Scope: `ds/LabeledField` `DIALOG_FIELD`, `ds/DialogForm` `ToolbarSelect` and `ToolbarMenuButton`, `NewBoardDialog`.

## 2026-12-16, [UI] Text weights follow the approved designs

- Decision: running text (body2), captions and the sidebar's entries are regular (400); page titles are medium (500). twake-mui sets body2, captions and its NavText in medium, and the app's page titles were bold.
- Decided by: Khaled Ferjani, the approved Twake Project designs win over the library's defaults
- Why: every screen read heavier than its design.
- Scope: `ds/theme` typography, in the default and high contrast themes; `ds/AppFrame` `SidebarEntry`; `ds/PageHeader` `PageTitle`. Text that sets its own weight keeps it.

## 2026-12-16, [UI] Cards, chips, labels and avatars take the designs' colours and sizes

- Decision: a card's chips are 24 px high and use the tints of the approved designs in light and dark: priorities P1 red, P2 amber, P3 teal, P4 grey; a due date red when late, amber today, grey otherwise. Labels take one of the designs' five tints (pink, blue, violet, amber, teal): a label without a colour by its name, a picked colour by its nearest hue, a grey one in grey. People's avatars and boards' initials are solid colours of the designs in place of twake-mui's gradients; the inbox is grey. Columns are 290 px wide.
- Decided by: Khaled Ferjani, the approved Twake Project designs win over the library's defaults
- Why: the board's cards differed from their mockups in colour, size and weight.
- Scope: `ds/Columns` `MetaChip`, `LabelChip`, `AvatarStack`, `Card`, `Column`; `ds/BoardIcon`; `PersonAvatar`; `TaskFacts`. High contrast keeps its own colours. Replaces the hue picked from a label's name.

## 2026-12-16, [UX] The sidebar lists All boards and the recent boards, as on the designs

- Decision: the sidebar's boards entry is All boards, with its + and no list of boards under it; Filters has no saved filters under it; there is no Favorites section. An open board lights its entry under Recent. The unread notifications show as a blue count at the end of their entry. Favorite boards and filters stay on the All boards and Filters pages.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the sidebar differed from its mockup.
- Scope: `AppShell` sidebar, `ds/AppFrame` `CountPill`. Replaces the folding boards and filters entries and the sidebar's Favorites.

## 2026-12-16, [UI] A board's breadcrumb starts from its project, and its views are a segmented switch

- Decision: a board opened from All boards titles itself with its project's tile and name, a link back to the boards, then its own name at 22 px. The view switch is a grey pill track with the current view raised on white, 40 by 32 px buttons. A board reached from the Archives still starts from the Archives.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the board header differed from its mockup.
- Scope: `BoardScreen`, `Crumbs` (`Origin.badge`), `ds/CrumbBar` `CrumbBadgeStep`, `ds/PageHeader` `ViewToggleGroup`. Replaces the All boards icon alone at the start of a board's breadcrumb.

## 2026-12-16, [UI] The task panel's title, fields, sub-tasks and tabs follow the design

- Decision: a task's title is 20 px medium. Its fields line up on a 136 px label column, 36 px a row. Sub-tasks show a 4 px bar of the share done. The Comments and History tabs are as wide as their names, Comments with its count.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the task panel differed from its mockup.
- Scope: `ds/SidePanel` `TitleInput`, `TitleText`, `Properties`, `Property`, `ActivityTabs`, `ProgressLine`; `TaskPanel`; `TaskProperties`.

## 2026-12-16, [UI] A task's field chips, dates and done sub-tasks follow the design

- Decision: the chips of a task's fields (people, labels, priority) are 26 px high with 13 px text and a 12 px cross. Each date is a chip of its own, the due date red when late and amber today. A done sub-task is struck through in grey. The panel's header is 56 px high.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the task panel differed from its mockup.
- Scope: `ds/Columns` `FieldChip`, `MetaChip` `field`, `LabelChip` and `PersonChip` with a cross, `Checklist`, `Row`; `ds/SidePanel` header; `Dates`; `PriorityChip`. Replaces the dates joined by dots on one line.

## 2026-12-16, [UI] Task lists follow the design

- Decision: on a wide screen the counts above a list are grey tiles with an icon; a phone keeps them outlined. A segmented switch fits its words, 14 px each side. A list's groups have 16 px headings, without the calendar before Late. Its rows are 44 px high with 14 px titles, 4 px-cornered labels, a 112 px board tag and the designs' column widths; the quick actions show at the end of the title's column.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: My tasks, Today and Future differed from their mockups.
- Scope: `ds/StatCards`, `ds/PageHeader` `ViewToggleGroup`, `ds/TaskTable`, `AgendaScreen`.

## 2026-12-16, [UX] Home shows the person's day, first in the sidebar

- Decision: Home, at `/home` and first in the sidebar, greets the person by their first name under the day's date and has a Create button for a task assigned to them. Four counts of their open tasks each open their page: Due today and Overdue open Today, Assigned to you and Waiting on others open My tasks; Waiting on others counts those blocked by another task. Up next for you lists their five soonest open tasks, undated ones last, each opening its panel. Recent activity shows their last three notifications. Boards shows four boards, favourites first.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the designs open the app on Home.
- Scope: `ds/Home`, `HomeScreen`, the sidebar's `AppNav`, the routes. All boards stays at `/`; moving it is not part of this decision.

## 2026-12-16, [UX] The app opens on Home, All boards moves to /boards

- Decision: Home is at `/`, where the app opens and the app name leads; `/home` redirects there. All boards is at `/boards`: its sidebar entry, the `g b` shortcut, the boards crumb of every page, Not found's way back and leaving a board lead there. `g h` opens Home. In an embed, a board and its shelves still go back to the project's page.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the designs open the app on Home.
- Scope: the routes, `AppShell`, `Shortcuts`, `Crumbs`, `BoardScreen`, `Archive`, `Problems`, `LeaveBoardDialog`, `HomeScreen`. Supersedes the line of the entry above that keeps All boards at `/`.

## 2026-12-16, [UI] Notifications follow the design

- Decision: chips above the list show all notifications, mentions, assignments or unread ones. A row names who acted in bold, with no reason badge on the avatar; a comment on a followed task reads "commented". On hover or focus, a row offers Open task, and Reply when it quotes a comment, which opens the task with its comment box open; on touch screens they always show. Group headers of lists are 16 px medium with their count in a pill.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Notifications page differed from its mockup.
- Scope: `ds/NotificationList`, `ds/ListView` `ListSection`, `Notifications`, `Comments`.

## 2026-12-16, [UI] Filters follow the design, pages line up under their title

- Decision: Saved filters is titled 16 px medium. A card's hidden edit and delete take no room, so a star alone sits at its corner. A card's chips read who, priority, due, label, words, board, section, then status, on the light chip of the design. A page's content is 24 px in from its edge, as its title.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Filters page differed from its mockup, and every page's content sat 8 px right of its title.
- Scope: `ds/FilterCard`, `ds/PhoneShell` `PageMain`, `FiltersScreen`.

## 2026-12-16, [UI] Settings follow the design

- Decision: the settings tabs are 36 px pills in a 4 px padded row, every label 14 px medium, the chosen one blue; Templates has the small mosaic icon. Section titles are 16 px medium, a setting's title 14 px medium over a 13 px hint, and sections are 760 px wide.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Settings page differed from its mockup.
- Scope: `ds/SettingsSection`, `SettingsScreen`.

## 2026-12-16, [UI] Home on a phone follows the design

- Decision: on a phone, Home has no Create button (the floating button creates), its counts are 76 px tiles 8 px apart with 22 px numbers, and each task of Up next puts its priority, due date, key and board on a line under its title. Recent activity names who acted in bold, on every screen.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: Home on a phone differed from its mockup.
- Scope: `ds/Home`, `ds/HomeRows`, `HomeScreen`.

## 2026-12-16, [UI] Notifications on a phone follow the design

- Decision: on a phone, a notification has no Reply or Open task button (tapping the row opens the task) and each day is a bordered card. The phone layouts of notification and Home rows are chosen in code, not by CSS alone, so the specs see them.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the hidden buttons kept their width on a phone and cut the text to a few letters.
- Scope: `ds/NotificationList`, `ds/HomeRows`.

## 2026-12-16, [UI] Today, Future and My tasks on a phone follow the design

- Decision: in the stacked layout of a narrow table (a phone, or beside an open panel), a task row has no quick actions (its panel sets the date or completes it), and the Late group starts with a calendar. Group counts are 20 px grey pills on a phone; in the wide table they stay 16 px, and Late's count is red with no pill.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the quick actions took a line of their own on a phone and left an empty band under the chips.
- Scope: `ds/TaskTable`, `ds/CompleteCircle`, `AgendaScreen`.

## 2026-12-16, [UI] Settings tabs fit a phone

- Decision: settings tabs keep their letters unspaced, and on a phone take 6 px of side padding and 6 px between icon and label.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: on a 390 px phone the labels were cut to "Gen…" and "Notificati…" where the mockup shows them whole.
- Scope: `ds/SettingsSection`.

## 2026-12-16, [UI] Search results follow the design

- Decision: a task found by search shows its assignees at the end of its row, top right on a phone, where rows also get 14 px of vertical padding. Search on a phone has no floating create button.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the assignees sat among the chips, and the floating button covered results, unlike the mockups.
- Scope: `ds/TaskList`, `AgendaScreen`, `AppShell`.

## 2026-12-16, [UI] A board on a phone follows the design

- Decision: on a phone, a board sits 16 px from the screen's edges so the next column peeks in, its progress card spans the width with a thin blue bar of the done share, and someone who can share finds the members through Share rather than beside the card. A viewer, who has no Share, keeps their role and the members there.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the board sat 32 px in, with members and a three-colour bar the phone mockup does not have.
- Scope: `BoardScreen`, `BoardHeader`, `HeroBoardNumbers`, `ds/HeroNumbers`, `ds/BoardHero`.

## 2026-12-16, [UI] A task on a phone follows the design

- Decision: on a phone, a task's fields are 44 px rows with 8 px between label and value, and its dates are lines of text in their tone rather than pills. A wide panel keeps 36 px rows and pills.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone task differed from its mockup.
- Scope: `ds/SidePanel`, `ds/Columns` `FieldChip`, `Dates`.

## 2026-12-16, [UI] The new task dialog follows the design

- Decision: the new task dialog pads its toolbar, content, notice and actions 24 px on the sides on a wide screen (16 px on a phone), as its design; the toolbar ends 16 px from the right edge, its close button's own padding makes up the rest. The text toolbar's buttons have no padding, so their icons keep 16 px. The new task description starts 80 px high.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the dialog was 32 px in on the sides and its toolbar icons were shrunk to 12 px.
- Scope: `ds/DialogForm`, `ds/RichTextToolbar`, `NewTaskDialog`.

## 2026-12-16, [UI] Menus follow the design

- Decision: a menu on a wide screen has 12 px corners, 6 px above and below its list and around its dividers, and 18 px icons 14 px from their label. The board menu is 264 px wide and the card menu 248 px. Leaving a board is in the error tone, with a left arrow. In the account menu, high contrast keeps its label in line with the others when off.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the menus differed from their mockups.
- Scope: `ds/Menu`, `ds/IconMenuItem`, `BoardMenu`, `CardMenu`, `AppShell`.

## 2026-12-16, [UI] Confirmations follow the design

- Decision: a confirmation is a 440 px dialog with 12 px corners, a 20 px title, 14 px text and 24 px side padding, as its design.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: confirmations were wider, with larger type and more space than their mockups.
- Scope: `ds/ConfirmDialog`.

## 2026-12-16, [UI] The keyboard shortcuts follow the design

- Decision: the shortcuts dialog takes the size of a confirmation, and lists one shortcut per row between dividers, each key in its own key cap, keys pressed in turn joined by a grey "then". The hint under the switch is 12 px grey text under its label. The `shortcuts.then` text is now the word alone in every language.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the dialog showed the keys as plain text, unlike its mockup.
- Scope: `Shortcuts`, `ds/KeyList`, `ds/HintedSwitch`, `ds/ConfirmDialog`, the locales.

## 2026-12-16, [UI] Dialogs follow the design

- Decision: every dialog that floats over the page has 12 px corners and keeps its content and actions 24 px from its sides. A dialog's title row is a 20 px semibold title, 16 px from the top and 24 px from the left. Full screen dialogs keep their own.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: twake-mui draws 6 px corners, 32 px sides and a 22 px title, unlike every dialog mockup.
- Scope: `ds/theme`, `ds/DialogHeader`, `ds/ClosableTitle`.

## 2026-12-16, [UI] The list view follows the design

- Decision: a list row shows its sub-task progress and comment count after the title, says "Unassigned" when nobody has the task, and starts its avatars at the left of their column. Its columns take the design's widths, and an open group has a divider under its 56 px header.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the board list mockup shows these facts and this layout.
- Scope: `ds/ListView`, `TaskListRow`, the locales.

## 2026-12-16, [UI] The timeline header and view switches follow the design

- Decision: the timeline circles today's date in blue, keeps the month named at the start of the visible days, and draws its header rows 28 px high. A view switch (layouts, zoom) colours the chosen segment blue.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the board timeline, list and calendar mockups show them so.
- Scope: `ds/Gantt`, `ds/PageHeader`.

## 2026-12-16, [UI] The calendar follows the design

- Decision: a calendar chip is tinted by its due state (red when late, amber when due today, blue otherwise, grey when done) and opens with a checkbox. The tasks without a date sit in a bordered 280 px card, which says when every task has a date. A task just created is outlined in blue, since a blue tint no longer sets it apart.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the board calendar mockup shows them so.
- Scope: `ds/Calendar`, `ds/Columns`, `CalendarTask`, `Layouts`, the locales.

## 2026-12-16, [UI] The progress view follows the design

- Decision: on a wide screen the progress cards stand three a row, the weeks' chart over two of them. A card is titled in 15 px medium, a share line shows its count in bold, priorities show as their flag chips, and the people's table heads its first column "Person" and rules its rows.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the board progress mockup shows them so.
- Scope: `ds/Progress`, `ds/LoadList`, `ProgressLayout`, the locales.

## 2026-12-17, [UI] A narrow list follows the phone design

- Decision: a list too narrow for columns has no heading row, unless it is sorted: the row then shows the sort and undoes it, since a sort also turns dragging off. Its rows line up their keys, put the priority, due date and labels on a line under the title, and the assignees at the end of the row.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone board list mockup shows the rows so, with no heading row and no sort.
- Scope: `ds/ListView`, `ds/ListDragPreview`.

## 2026-12-17, [UI] Task facts on a phone follow the phone design

- Decision: on a phone a card's title is 15 px, its chips 13 px, a label chip 24 px high, an ordinary due date bare of its grey ground, and a task's people 32 px.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone board Kanban and list mockups draw them so.
- Scope: `ds/Columns`.

## 2026-12-17, [UI] A phone's calendar follows the phone design

- Decision: on a phone the month has no grid lines, short weekday names and a dot a task in its due tone (late red, today amber, open blue, done grey). The toolbar keeps one row with the full month, wrapped rather than cut, and bare Month and Week toggles. The picked day is titled in full with "Today" and its count of tasks. No date is a row under it, not a card.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone board calendar mockup draws it so.
- Scope: `ds/Calendar`, `ui/boards/Layouts`.

## 2026-12-17, [UI] A phone's timeline follows the phone design

- Decision: on a phone the timeline runs edge to edge under a 16 px title. Its names column is 144 px with each task's key above its title, a month is headed by its days alone, and bars are drawn bare, 20 px high. Today's line is solid on every screen.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone and desktop board timeline mockups draw it so.
- Scope: `ds/Gantt`, `ds/GanttBar`, `ds/GanttRow`, `ds/Calendar`, `ui/boards/GanttLayout`.

## 2026-12-17, [UI] Progress tiles and cards follow the design

- Decision: a count tile has a 13 px label over a medium weight count, from the top, 16 by 20 px of padding and a 12 px radius. A phone lays three tiles then two wider ones, with 24 px counts, tighter padding and 14 px card titles.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the desktop and phone board progress mockups draw them so.
- Scope: `ds/Progress`.

## 2026-12-17, [UI] The day under a narrow month lists its tasks as rows

- Decision: under a narrow calendar month, the picked day's tasks are list rows, with their key, chips and people, rather than chips. They are not dragged onto another day from there; the task's date field, or a drag in the week view, moves them.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone board calendar mockup lists the day so.
- Scope: `ds/Calendar`, `ui/boards/Layouts`, `ui/boards/BoardCalendar`.

## 2026-12-17, [UI] Dialogs take the widths of their designs

- Decision: Export and Move board are 440 px wide, Labels 560 px, Manage, Import and a custom field 640 px, and a template 680 px. The others keep twake-mui's 480 px or 544 px.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the dialog mockups draw them at these widths.
- Scope: `ds/dialogWidth` and the dialogs it sizes.

## 2026-12-17, [UI] A label's name and colour fields are 48 px high

- Decision: the label dialog's name field, a custom field's options and every colour button are 48 px high, the button 56 px wide.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the label and custom field mockups draw them so, within Swann's 44 to 48 px rule for inputs.
- Scope: `ds/LabeledField`, `ds/ColorPicker`, `ui/boards/LabelDialog`, `ui/boards/CustomFieldDialog`.

## 2026-12-17, [UI] Dark columns and days follow the dark designs

- Decision: dark, a board's columns and the days outside a calendar month are 7.2 % white over the board, lighter than it, not the darker page ground. On every theme, an open task's calendar chip reads in the text colour with its box in blue, a card's sub-task count is 12 px regular as the chips beside it, and a list's Unassigned is 13 px.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the dark and light board Kanban, list and calendar mockups draw them so.
- Scope: `ds/Columns`, `ds/Calendar`, `ds/ListView`.

## 2026-12-17, [UI] Dark progress tiles and timeline bars follow the designs

- Decision: dark, a progress tile is 7.2 % white over the page and a share bar's track 10 % white, lighter than the page rather than darker. On every theme, a timeline bar is 26 px high with a 6 px radius.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the dark board progress mockup and both board timeline mockups draw them so.
- Scope: `ds/Progress`, `ds/GanttBar`.

## 2026-12-17, [UI] Sub-tasks sit on their list's edge, under a blue "+" line

- Decision: a sub-task's box sits on the edge of its list, each row 32 px with 10 px before its title, a nested sub-task 26 px in. Add a sub-task is a blue "+" line of body text, no longer a small checklist button.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the task panel mockups, light and dark, draw them so.
- Scope: `ds/Columns`, `ui/boards/TaskPanel`.

## 2026-12-17, [UI] A settings select is 44 px high

- Decision: a select on a settings line, as the first day of the week, is 44 px high, as the dialogs' one-line fields, not the theme's 48 px.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the settings mockups, light and dark, draw it so.
- Scope: `ds/SettingsSection`.

## 2026-12-17, [UI] Manage board's tabs and fields follow the design

- Decision: Manage board's tabs are as wide as their names, 48 px high over a full-width line. On Fields, a heading is 16 px semibold, each row at least 56 px, its select 184 by 44 px followed by a 76 px slot for the edit and delete buttons, and New field is a light blue pill.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Manage board mockups, light and dark, draw them so.
- Scope: `ds/SidePanel`, `ds/SettingsTable`, `ui/boards/ManageBoard`, `ui/boards/FieldSettings`.

## 2026-12-17, [UI] The CSV dialogs' text is 14 px

- Decision: the lead text of Export to CSV and Import from CSV, the column step's lead and its missing-title note, and the Include archived tasks label are 14 px, not the theme's 16 px.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the export and import mockups, light and dark, draw them so.
- Scope: `ui/boards/ExportDialog`, `ui/boards/ImportDialog`.

## 2026-12-17, [UI] The notifications header keeps to the list's width

- Decision: the notifications page's title row, with the unread count, Mark all as read and the settings button, keeps to the list's 800 px. A row's avatar initials are 12 px, and dark, Open task is 7.2 % white rather than the page's darker ground.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the notifications mockups, light and dark, draw them so.
- Scope: `ds/CrumbBar` `CrumbRow`, `ui/boards/Crumbs` `PageCrumbs`, `ds/NotificationList`, `ui/boards/Notifications`.

## 2026-12-17, [UI] Segmented tracks and saved filter cards follow the designs

- Decision: a segmented track (the board's view switch, Group by, Settings' tabs) has 4 px around and between its buttons, so 40 px high, its unpicked labels in the text colour; dark, the track is 7.2 % white over the page rather than darker. A saved filter card's name is 15 px medium and its count 13 px.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the board, My tasks, settings and filters mockups, light and dark, draw them so.
- Scope: `ds/PageHeader` `ViewToggleGroup`, `ds/FilterCard`.

## 2026-12-17, [UI] The Bin is titled alone

- Decision: on a desktop as on a phone, the Bin's title is "Bin" alone, with no All boards crumb before it. Its line under the title still speaks of tasks only: the design says boards and tasks, but only a binned task is purged after 30 days.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Bin mockups, light and dark, draw it so; a line saying boards are purged would be false.
- Scope: `ui/boards/Bin`.

## 2026-12-17, [UX] Today filters by assignee and moves its late tasks to today

- Decision: Today's header offers three chips, All, Mine and Unassigned, then New task on a desktop. All lists every task of Today, Mine those assigned to the signed-in person, Unassigned those with no assignee; the choice is kept on the device. The Late group's header has a light blue Move to today button, moving every late task listed on a board the person can edit to today, as each row's quick action does. The design's note "Tasks with a date also show in Twake Calendar" is left out: the calendar feed is removed (backend decision of 2026-12-09), so it would be false.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Today mockups, light and dark, draw them so.
- Scope: `ui/agenda/AgendaScreen`, `ui/agenda/TodayActions`, `ds/TaskTable`, `ds/SettingsTable`.

## 2026-12-17, [UI] Day headers lighten their date, and chips are 13 px

- Decision: on Future and My tasks, a day group's name is medium weight and its date after it ("· Dec 20") regular in the secondary text colour; Today keeps both alike, as its design. Show completed is 14 px. A filter chip (Today's All, Mine, Unassigned; search's scope) is 13 px regular, and dark, 7.2 % white, or 16 % primary when picked. Task rows stay 44 px: Today's design draws 38 px, but My tasks and Future draw 44 px with the same table.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Today, Future and My tasks mockups, light and dark, draw them so.
- Scope: `ds/TaskTable` `TaskTableGroup`, `ds/PageHeader` `ChipToggleGroup`, `ui/agenda/AgendaScreen`.

## 2026-12-17, [UI] Archives is titled alone

- Decision: on a desktop as on a phone, Archives is titled alone, with no All boards crumb before it. The design's note that boards in the bin are deleted after 30 days is left out, since only binned tasks are purged.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Archives mockups, light and dark, draw it so.
- Scope: `ui/boards/BoardsScreen`.

## 2026-12-17, [UI] Fields round 8 px, and New task's title and rows follow its design

- Decision: every outlined field rounds its corners 8 px, not twake-mui's 4 px. New task's title is a 44 px field in 18 px medium, set in from the dialog's edge as its line; a dialog's property rows are 40 px where the side panel's stay 36 px; the Template button is 14 px with 8 px corners, as the selects beside it. New board's intro is 14 px. Archive board, the last admin's notice and the discard question take the confirmation dialog's 440 px, 20 px title and 14 px text.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the New task, New board, custom field and settings mockups, light and dark, draw them so.
- Scope: `ds/theme`, `ds/SidePanel` `PlainTitleInput` `Properties`, `ds/DialogForm` `ToolbarMenuButton`, `ds/DiscardDialog`, `ui/boards/NewBoardDialog`, `ui/boards/ArchiveBoardDialog`, `ui/boards/LeaveBoardDialog`.

## 2026-12-17, [UI] A late group's count is tinted unless it has an action

- Decision: on a wide Future or My tasks, the Late group's count sits in a red-tinted pill, 8 % red light and 16 % dark. On Today, where Move to today follows it, the count stays clear. A phone keeps the grey pill, as its mockups draw.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Future, My tasks and Today mockups, light and dark, draw them so.
- Scope: `ds/TaskTable`, `ds/GroupCount`.

## 2026-12-17, [UI] Notification settings sit in a card past a phone

- Decision: past a phone, the notification events sit in a 12 px bordered card under a 44 px grey head with 13 px column names. Each row is 64 px with its icon on a 32 px grey tile, and the switch columns are 96 px. A phone keeps the flush list with dividers.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the desktop notification settings mockups, light and dark, draw the card; the phone ones draw the flush list.
- Scope: `ds/SettingsSection` `SwitchTable` `SwitchRow`.

## 2026-12-17, [UI] Desktop search follows its design

- Decision: past a phone, search filters on chips, lists the boards it finds as 96 px cards with their open and late counts, and heads the tasks "Tasks" with a count pill. A found task shows a done circle, its title in the text colour with the match in bold, and its labels before its priority and due date. Status keeps All, Open and Done, as the phone design, rather than the desktop design's single Include done chip, which could not list done tasks alone. A group's heading is 16 px medium beside a count pill, over a 12 px card. A board card names its project and key, as the design, without the Space chip: a space's board shows the space's name there. A phone keeps its tinted matches and rows.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the desktop search mockups, light and dark, draw it so.
- Scope: `ds/TaskList` `TaskGroup` `TaskRow`, `ds/FoundBoardCard`, `SearchScreen`, `SearchScope`, `AgendaScreen` `AgendaRow`.

## 2026-12-17, [UI] The phone's menu and create buttons follow the dark design

- Decision: the phone's menu button draws its 16 px icon whole in a 40 px circle, tinted white at 7.2 % in dark. In dark, the floating create button is a deep blue with a light blue icon.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: twake-mui's 16 px padding squeezed the icon to 8 px, and the dark phone mockups draw both buttons so.
- Scope: `ds/PhoneShell` `MenuButton` `PhoneFab`.

## 2026-12-17, [UI] A board's filters sit on a panel

- Decision: a board's filters sit on a tinted 12 px panel: the text field is 320 px wide and the criteria are 44 px high, 8 px round, each named after its icon (person, label, flag, calendar). Search keeps its 32 px criteria.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the board filter mockups, light and dark, draw them so.
- Scope: `ds/FilterBar` `FilterBar` `FilterField` `FilterChip`, `BoardFilter`.

## 2026-12-17, [UI] A task's full page spans its header across the page

- Decision: on a wide task page, the header spans the whole width and the properties start under it, in a column at most 440 px wide with 32 px of padding; the content starts 40 px under the header. The peek keeps its layout.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the full task page mockups, light and dark, draw it so; the properties took a third of the page from its top.
- Scope: `ds/SidePanel`.

## 2026-12-17, [UI] Fields are 44 px high, and a chosen option is grey

- Decision: every outlined field other than a small one is 44 px high, its label centred in it, and the chosen option of a select is marked grey (8 % black light, 16 % white dark), not blue.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the dialog and settings mockups, light and dark, draw their fields 44 px high and their chosen option grey; MUI's are 56 px and blue.
- Scope: `ds/theme`.

## 2026-12-17, [UI] A dialog form keeps its title and actions in view

- Decision: every dialog form scrolls its content alone, its title and actions staying in view; a field's hint is upright and 12 px; a framed editor sets its tools first and its Write and Markdown tabs at the end (the tabs first on a phone), in an 8 px frame of a field's outline colour; the template dialog writes "Description" on that frame.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the template dialog mockups, light and dark, draw it so, and every desktop mockup with an editor sets its tools first.
- Scope: `ds/DialogForm`, `ds/RichText` `RichTextEditor`, `ds/theme`, `TemplateDialog`, `NewTaskDialog`, `FiltersScreen`.

## 2026-12-17, [UI] Dialog titles are 20 px, and moving a task labels its fields above them

- Decision: a dialog's plain title is 20 px semibold, 24 px from the edges, as a `DialogHeader`'s; moving one task or several to another board writes "Board" and "Section" above their fields.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the move and bulk mockups, light and dark, draw them so.
- Scope: `ds/theme`, `TransferTask` `SectionSelect` `BoardSelect`, `BulkDialogs`.

## 2026-12-17, [UI] Delete is red in the card and section menus

- Decision: a card's and a section's Delete are in the error tone; a section's Delete sits under a line, and its moves take chevrons, as a card's.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the card menu and section mockups, light and dark, draw them so.
- Scope: `ds/IconMenuItem`, `CardMenu`, `SectionControls`.

## 2026-12-17, [UI] An off switch takes the design colours

- Decision: an off switch has a `#E1E3E6` track in light; in dark, a `rgba(255,255,255,.16)` track and a `#4E5052` thumb. Checked and disabled switches keep twake-mui's colours.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the New task mockups, light and dark, draw the "Create another" switch so; twake-mui's white thumb glares on the dark paper.
- Scope: `ds/theme`.

## 2026-12-17, [UI] A switch is 40 by 24 px, its thumb 18 px

- Decision: a medium switch draws a 40 by 24 px track and an 18 px thumb 3 px in from its edge, on or off; in dark the thumb is `#4E5052` on or off. The switch keeps its 56 by 40 px target. The phone settings mockup's 44 px switch is not followed: one switch size on every screen.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the desktop settings and New task mockups, light and dark, draw the switch so.
- Scope: `ds/theme`.

## 2026-12-17, [UI] A new task's description lines up with its title

- Decision: the bare description editor sets its text 8 px in, as the title field does.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the New task mockups, light and dark, start the description under the title's first letter.
- Scope: `ds/RichText`.

## 2026-12-17, [UI] A select opens its options under its field

- Decision: a select opens its options 8 px under its field, as wide as the field, in a menu with 12 px corners, where MUI opens them over the field. The custom field dialog is 600 px wide. A property select of the task panel keeps its own menu.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the custom field and notification settings mockups, light and dark, draw the menus so, and the custom field dialog 600 px wide.
- Scope: `ds/theme`, `DueFields` `unitName`, `CustomFieldDialog`.

## 2026-12-17, [UI] A board card on a phone takes the phone design's sizes

- Decision: on a touch screen a board card's star and menu are 36 px buttons, 8 px from the card's edge; on a phone its name is 15 px; below the large breakpoint its members are 28 px avatars.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone boards mockups, light and dark, draw the card so.
- Scope: `ds/TileGrid` `BoardCard`, `BoardsScreen`.

## 2026-12-17, [UI] A phone board's columns and title take the phone design's sizes

- Decision: on a phone, a kanban column is 320 px wide with its cards 12 px in from its sides and bottom, a card's key is 13 px, and a board's title in the phone header is 17 px, 10 px from its icon. Wider screens keep their sizes.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone kanban mockups, light and dark, draw them so.
- Scope: `ds/Columns` `Column` `SelectableKey`, `ds/PhoneTitle`.

## 2026-12-17, [UI] A phone's list runs from edge to edge and shows every label

- Decision: on a phone, a list's sections and rows run from one edge of the screen to the other, 16 px in, the key 8 px from the title; a section's header is 44 px high, its name 15 px and its count in a 20 px chip. A row shows every label, wrapping to a new line, and its blocked, subtask and comment chips after its due date. Wider screens keep their layout and still fit the labels on one line with a "+n" chip.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone list mockups, light and dark, draw it so.
- Scope: `ds/ListSection`, `ds/ListView` `ListRow`, `ds/PhoneShell` `usePhoneScreen`, `TaskListRow`.

## 2026-12-17, [UI] A phone's calendar runs its day and tray from edge to edge

- Decision: on a phone, the calendar's picked day and its "No date" tray run from one edge of the screen to the other, with one line between each part and no gap. The day's title sits 14 px under its line, and a line runs over its first task. The tray's row is 44 px high, its name 15 px, and its count is written bare in grey. The previous, today and next buttons are 36 px high. Wider screens keep their layout.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone calendar mockups, light and dark, draw it so.
- Scope: `ds/Calendar` `CalendarToolbar` `CalendarBody` `CalendarTray` `DayAgenda`.

## 2026-12-17, [UI] A phone's timeline lists its tasks bare

- Decision: on a phone, the timeline shows no drag grip before a task and no add button in a section's title; its tasks sit 16 px in. A task is added from the floating button; the timeline's rows are reordered from a wider screen. Wider screens keep the grips and the add buttons.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone timeline mockups, light and dark, draw neither, and the add button cut the section's name short.
- Scope: `ds/GanttRow` `GanttRow` `GanttGrip`, `ds/Gantt` `GanttSection`.

## 2026-12-17, [UI] A phone's progress writes its shares plain

- Decision: on a phone, the progress cards stand 12 px apart, as do the lines of a share. A share's count is written plain in grey, 14 px; priorities and labels are written as their names, not chips. The weeks under the chart read as "Oct 26", 12 px, as on wider screens. The people's table leaves its first column unheaded and its rows unruled, with 32 px avatars and 48, 64 and 72 px count columns. Wider screens keep the bold counts, the chips, the "Person" heading and the ruled rows.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone progress mockups, light and dark, draw it so.
- Scope: `ds/Progress` `ProgressGrid` `StatTiles` `ShareBar` `ShareBars` `WeekBars`, `ds/LoadList`, `ProgressLayout`.

## 2026-12-17, [UI] A phone's task sits its title close and sizes its chips as its design

- Decision: on a phone, a task's header bar is 52 px high, its title 12 px under it with 26 px lines, and its properties start right under the title. An assignee is a 32 px pill with a 28 px avatar, its name 14 px and its cross 8 px; a removable label is a 24 px pill, 12 px medium, with a 7 px cross. A sub-task row is 44 px, its box 12 px from its title, and the sub-tasks show no progress line: the count in their title says it. Wider screens keep their layout.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone task mockups, light and dark, draw it so.
- Scope: `ds/SidePanel` `SidePanel` `TitleInput` `ProgressLine`, `ds/Columns` `Checklist` `LabelChip` `PersonChip`.

## 2026-12-17, [UI] A phone's docked comment box shows its send button and says @ mentions

- Decision: the comment box docked at the bottom of a phone's task reads "Write a comment, @ to mention" in a pill with a stronger outline, and shows the send button at its end, resting, in a 52 px segment of its own. A tap anywhere on it opens the editor, as before. The editor itself and wider screens keep "Write a comment…".
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone task mockups, light and dark, draw it so, and the prompt tells a person on a phone that @ mentions someone.
- Scope: `ds/DockedComposer`, `Comments`, `editor.commentDockPlaceholder` in every locale.

## 2026-12-17, [UI] On a phone, dialogs rise from the bottom as sheets

- Decision: on a phone, every dialog that is not full screen docks to the bottom edge, the width of the screen, rounded by 16 px at its top, with a grab handle above its title, and stops 96 px short of the top. New task is one of these sheets on a phone instead of taking the whole screen; a tablet still gives it the whole screen.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone mockups, light and dark, draw New task, New board, Export, Archive board, Members, Move task and Delete comment so, in reach of the thumb.
- Scope: `ds/theme` `phoneSheets`, `ds/DialogForm` `DialogToolbar` `BodyDivider`, `NewTaskDialog`.

## 2026-12-17, [UI] On a phone, a task's dates open on a page of their own

- Decision: on a phone, the dates of a task (and a reminder, and a new task's dates) open as a page under the app bar instead of a popover: a back button, the title, the task's key and title under it, the fields with 24 px gutters, and Cancel and Save at its foot. The quick picks are 32 px high, the calendar spreads 40 px days across the page, and the start date, deadline and duration show without "More options".
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Dates mockup, light and dark, draws it so; a popover anchored to a row is cramped at a phone's width.
- Scope: `ds/EditorPopover` `EditorPopover` `EditorActions`, `ds/Pickers` `DayCalendar` `QuickPicks`, `Dates`, `Reminders`, `NewTaskDialog`, `editor.back` in every locale.

## 2026-12-17, [UI] A phone's new task asks what needs to be done in a framed form

- Decision: on a phone, the new task sheet is titled "New task" in 18 px medium; the title is an outlined 48 px field under a "Task title" label, asking "What needs to be done?"; the description sits in a frame with Write and Markdown above the text and the formatting tools under it, on one line that scrolls sideways; no line separates it from the properties. Wider screens keep the plain title and the bare description.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone New task mockups, light and dark, draw it so.
- Scope: `ds/SidePanel` `FramedTitleInput` `FramedTitleLabel`, `ds/RichText` `split`, `ds/DialogForm` `ToolbarTitle`, `NewTaskDialog`, `newTask.titlePlaceholder` and `newTask.sheetTitle` in every locale.

## 2026-12-17, [UI] On a phone, pickers rise from the bottom as sheets

- Decision: on a phone, a picker (assignees, labels, dependencies, a people or task field) rises as a bottom sheet instead of a popover: its title and Done at the top, the search under them, options in 56 px rows with a 32 px avatar and a checkbox at the end, groups in 13 px grey, and its note at the foot under a line. Wider screens keep the popover.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Assign mockup, light and dark, draws it so; rows a thumb can tap.
- Scope: `ds/Picker` `PickerPopover` `PickerOption` `PickerGroup`, `ds/PickerSheet`, every caller of `PickerPopover`, `picker.done` in every locale.

## 2026-12-17, [UI] A phone's label picker closes from a cross and marks a choice with a check

- Decision: on a phone, the labels sheet closes from a cross and marks a chosen label with a check in 52 px rows, with "Create a label" under a line; the people, dependency and field sheets keep Done and checkboxes. Every picker sheet has a filled 44 px search and opens without raising the keyboard.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Labels mockup draws it so, and the Assign one draws Done and boxes; neither draws the search focused.
- Scope: `ds/PickerSheet` `SheetClose`, `ds/Picker` `PickerCreate`, every caller of `PickerPopover`, `picker.close` in every locale.

## 2026-12-17, [UI] A phone's menu sheet names what it acts on

- Decision: a menu that rises as a sheet has a grab handle, items inset 24 px at 15 px, and, when given one, a heading over a line: a card's menu shows the task's key, first label and title; a board's menu shows its tile, name and project.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone card menu and board menu mockups, light and dark, draw them so.
- Scope: `ds/Menu` `heading` `MenuHeading`, `CardMenu`, `BoardMenu`.

## 2026-12-17, [UI] A phone writes a comment as a chat

- Decision: where the comment box docks, the open box is one row: the writer's avatar, a pill that grows with the text up to 120 px, and a round send button; no tabs, no toolbar, no Ctrl+Enter hint. People to mention list over the whole width above it, in 52 px rows. Wider screens keep the full editor.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Mention mockup, light and dark, draws it so; Markdown and the toolbar stay on wider screens.
- Scope: `ds/DockedComposer` `avatar` `send` `useDocked`, `ds/RichText` `chat`, `ds/Suggestions` `above`, `ui/boards/CommentComposer`.

## 2026-12-17, [UI] A phone reads a task's history as a timeline

- Decision: on a phone, a task's history reads from its creation down, 32 px avatars joined by a line; wider screens keep the newest change first.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone History mockup, light and dark, draws a timeline from the creation; the desktop one lists the newest first.
- Scope: `ds/SidePanel` `Feed` `timeline`, `ui/boards/History`.

## 2026-12-17, [UI] A phone sheet keeps its buttons at its end

- Decision: on a phone, a dialog docked as a sheet keeps its buttons at the end of their row, each as wide as its text and 44 px high, instead of twake-mui's buttons stretched over the row.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: every phone sheet mockup with actions (move to another board, new board, archive) draws them so.
- Scope: `ds/theme` `phoneSheets`.

## 2026-12-17, [UI] The phone drawer spaces its entries as its design, with a red count

- Decision: the phone drawer is rounded 16 px on its right, its entries start 12 px in with 14 px between icon and 15 px text, its title 20 px in; Home is the outline house in the text colour; the unread count is a 20 px red pill, red as an unread count wherever it shows.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Drawer mockup, light and dark, draws it so, and the designs ask for outline icons; twake-icons' Home is filled and grey.
- Scope: `ds/PhoneShell` `MenuDrawer` `DrawerTitle`, `ds/AppFrame` `CountPill`, `ds/OutlineIcons` `HomeIcon`, `AppShell`, `HomeScreen`.

## 2026-12-17, [UI] A phone titles its pages 28 px

- Decision: on a phone, a page's title (Today, My tasks, Archives, Settings, Notifications, Bin, Boards) is 28 px on a 34 px line, medium; wider screens keep twake-mui's h3.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: every phone page mockup, light and dark, titles its page so.
- Scope: `ds/PageHeader` `PageTitle`.

## 2026-12-17, [UI] Dialogs turn into sheets at the phone layout's breakpoint

- Decision: dialogs dock to the bottom as sheets below twake-mui's `sm` breakpoint (544 px), the width where the phone layout and the phone pickers start, instead of below 600 px.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: between 544 and 600 px a dialog was a phone sheet over the wider layout, and a picker inside it was a popover.
- Scope: `ds/theme` `phoneSheets`.

## 2026-12-17, [UI] A phone's settings tabs share their row, and its account is 32 px

- Decision: on a phone, the settings tabs share the row out, the ones not chosen regular and grey, and a section's hint is 13 px; the account in the phone bar is a 32 px avatar. Wider screens keep medium tabs in the text colour and a 24 px avatar.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Settings mockups, light and dark, draw them so, and every phone mockup's bar has a 32 px account.
- Scope: `ds/SettingsSection` `SettingsTabs` `SettingsSection`, `ds/TopBar`.

## 2026-12-17, [UI] A phone's notifications put mark all under the title

- Decision: on a phone, the notifications title shares its row with the settings alone; the unread count and Mark all as read sit on the row under it. A row tops its avatar and cross with its sentence, and its task and excerpt are 13 px, the task grey.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Notifications mockups, light and dark, draw them so.
- Scope: `ds/NotificationList` `NotificationRow` `UnreadBar`, `ui/boards/Notifications`.

## 2026-12-17, [UI] A phone's task rows wrap their title, and a list keeps its dates on a chip

- Decision: on a phone, a task row (search, agenda) wraps its title at 15 px, never underlined, and its excerpt at 13 px. In a task row an ordinary date keeps its grey chip, grey text on a phone; a board card's stays bare.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Search and My tasks mockups draw rows so, and the phone board mockups draw a card's ordinary date bare.
- Scope: `ds/TaskList` `TaskRow`, `ds/Columns` `MetaChip`.

## 2026-12-17, [UI] A phone's task list writes a group's date as its day, and keeps dates on a chip

- Decision: in a stacked task list (My tasks on a phone), a group's heading is 15 px, its date as medium and white as its day, and an ordinary date keeps its grey chip with grey text. A label's text sits on a 16 px line, so its descenders are not cut.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone My tasks mockups, light and dark, draw them so; a label's "g" was cut on a 12 px line.
- Scope: `ds/TaskTable` `TaskTableGroup` `TaskTableRow`, `ds/Columns` `LabelChip`.

## 2026-12-17, [UI] A phone's span switch is a 10 px track of 32 px segments

- Decision: the phone's segmented switch (Future's spans) sits on a grey track rounded 10 px with 2 px of padding, its segments 32 px high, rounded 8 px, in regular 13 px; the chosen one is raised on the paper.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Future mockups, light and dark, draw it so.
- Scope: `ds/PageHeader` `SegmentedToggleGroup`.

## 2026-12-17, [UI] A phone's archived board card sets its footer apart, Unarchive a pill

- Decision: on a phone, an archived board card's footer sits under a line, its count 13 px, and Unarchive is a tinted 32 px pill with the restore icon.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Archives mockups, light and dark, draw it so.
- Scope: `ds/TileGrid` `BoardCard`, `ui/boards/BoardsScreen`; `TileGrid` and `Tile` move to `ds/Tiles`, `BoardMembers` to its own file, to keep both files under 400 lines.

## 2026-12-17, [UI] A phone's Bin and archived-task cards follow the Bin design

- Decision: below md, a shelf card is padded 14 px with 12 px between its parts, its title 15 px, when 13 px, its board icon 36 px; Restore is a tinted 32 px pill and Delete for good a 44 px button. A binned board shows no days left, as no job purges binned boards. On a phone, a page's subtitle sits 4 px under its title, 19 px high.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Bin, Archives and Filters mockups, light and dark, draw it so.
- Scope: `ds/ShelfList`, `ds/CrumbBar` `CrumbRow`, `ui/boards/BinnedBoards`.

## 2026-12-17, [UI] A breadcrumb names its origin; Not found, Offline and Sign in follow their designs

- Decision: a breadcrumb starts with its origin's icon and name ("Boards", not the icon alone, and not "All boards"). A page that is only an empty state titles it 20 px, 32 px under its tile, with a 44 px button. The offline warning is a 12 px rounded banner in the designs' amber with a circled warning icon, 16 px from a phone's sides and 24 px from its bottom. On a phone, the sign-in screen has a 96 px icon, a 24 px title, a 15 px hint and a 44 px button.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Not found, Offline and Sign in mockups, desktop and phone, light and dark, draw them so; this replaces the icon-only origin taken from Twake Drive's path.
- Scope: `ui/boards/Crumbs`, `ds/EmptyState`, `ds/Toast` `WarningToast`, `ui/shell/Offline`, `index.html`. The sign-in screen stays light in dark mode: it shows before the app knows the user's theme.

## 2026-12-17, [UI] A phone's Share, board filters, selection and board shelves follow their designs

- Decision: the Share dialog is titled after the project it shares, in quotes, lists "People with access" under a heading, and says who an invite reaches in a footer under a line. On a phone, a board's filter panel has no card around it, its criteria are 32 px pills scrolling in one row, and a line closes it; while selecting, a list row shows its check box before its key, the keys one column wide; a board's archived tasks and bin take the board's phone header, the board's name over the shelf's, with the two shelves as full width tabs. New board keeps Swann's 2026-12-16 review (labels above, a 72 px icon circle) over the older phone mockup.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone Share, Board filters, Bulk select, Board trash and Board archived mockups, light and dark, draw them so.
- Scope: `ui/boards/ShareDialog`, `ds/FilterBar`, `ds/Columns` `SelectableKey`, `ds/PhoneTitle`, `ds/PageHeader` `PhoneTabs` and `ToggleLabel`, `ui/boards/Archive`.

## 2026-12-17, [UI] A phone's New task, templates, Import and Export follow their designs

- Decision: on a phone, a full screen dialog closes from the start of its header, a back arrow for the template editor, under a line; New task is a sheet 96 px short of the screen's top with no line under its title, and its template list drops from its button rather than rising as a sheet. The template editor puts its toolbar under the text, with emoji, and its buttons at the end. Import maps its fields in two columns, previews the tasks as rows of one list with short dates, and keeps Back apart from Import; Export's text sits right under its title.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the phone New task, Template picker, Template dialog, Import and Export mockups, light and dark, draw them so.
- Scope: `ds/DialogHeader`, `ds/DialogForm` `DialogToolbar`, `ds/Menu` `anchored`, `ds/ImportPreview`, `ui/shell/TemplatePicker`, `ui/settings/TemplateDialog`, `ui/boards/ImportDialog`, `ui/boards/ExportDialog`.

## 2026-12-17, [UI] An embed lists its boards as cards and takes the phone board header

- Decision: an embedded project lists its boards under "All boards" and their count, each a board card with its open, for you and late counts and its members, and an arrow on a phone; it has no subtitle, star nor menu. On a phone, an embedded board takes the phone board header without a way back, the host's to give, and without members. A screen that broke shows the large tile, as Not found. Home's recent activity shows each person in a 32 px avatar.
- Decided by: Khaled Ferjani, the approved Twake Project designs win
- Why: the Embed home, Embed board, Problems and Home mockups, desktop and phone, light and dark, draw them so. The Embed task mockup draws a filled Complete and no board in the breadcrumb, where the Task mockup draws the same panel outlined and with its board; the embed keeps the Task mockup's.
- Scope: `ui/embed/Embed`, `ds/TileGrid` `BoardCard` (`subtitle` null, `chevron`), `ds/CreateCard`, `ds/CountHeading`, `ui/boards/boardCounts`, `ui/boards/PhoneBoardHeader`, `ui/boards/BoardHeader`, `ui/shell/Problems`, `ui/home/HomeScreen`.

## 2026-12-17, [UI] Home greets the person by their platform profile name

- Decision: Home's greeting takes the first word of the name the person gave their platform profile, the one the platform bar shows; then the SSO's name; then the email.
- Decided by: Khaled Ferjani
- Why: Linagora's SSO sends no name claim, so Home greeted people by their email while the bar named them.
- Scope: `ui/queries/profile`, `ui/home/HomeScreen`.

## 2026-12-18, [UI] A phone's board header keeps its essentials and puts the rest in its menu

- Decision: on a phone, a board's header shows a round grey back button, the board's icon, its name over its project, and the ⋯ menu, with no cover. The menu's heading shows the board's progress, then come the star, the layout, the filter and Share, then the board's other actions. The archived tasks and the bin of a board take the same back button. Wider screens keep their header.
- Decided by: Khaled Ferjani: on a phone, Swann's TwakeProject mobile frames and his Cards vs Lists rule win (issue [#1226](https://github.com/linagora/twake-project/issues/1226))
- Why: the TwakeProject board view on a phone (frame 236:3766) draws the header so, and the toolbar crowded the screen above the board.
- Scope: `ui/boards/BoardHeader`, `BoardMenu`, `LayoutSwitch` `LayoutMenu`, `PhoneBoardHeader`, `Archive`; `ds/PhoneTitle` `PhoneBackButton`, `ds/Menu` `MenuHeading` `footer`, `ds/Toast` `NoticeToast`, `ds/BoardHeroSkeleton`.

## 2026-12-18, [UI] A phone's top bar holds the search icon, and each page its menu beside its title

- Decision: replaces, in "Below lg, the boards page is titled Boards and its floating button creates a board" (2026-12-14), "the menu and the search sit on their own row under the top bar, the search filling it" and "The menu drawer starts with a Boards title". Below lg, the top bar is the platform's, as in the other apps, with a search icon before its menus. Each page's header starts with the round menu button, then its title, 22 px semibold on a phone, with no line under it. The menu drawer is titled "Project", with a search icon, which closes it and opens the search, and a + in the primary color that creates a task. The search page's back arrow goes home. Wide screens keep their header.
- Decided by: Khaled Ferjani: on a phone, Swann's TwakeProject mobile frames win (issues [#1224](https://github.com/linagora/twake-project/issues/1224), [#1225](https://github.com/linagora/twake-project/issues/1225), [#1228](https://github.com/linagora/twake-project/issues/1228))
- Why: the TwakeProject top bar (frame 236:3898), Today (234:2709) and search (236:3899) frames draw them so, as Drive and Space do.
- Scope: `ui/shell/AppShell`, `ui/agenda/SearchScreen`; `ds/AppFrame`, `ds/CrumbBar` `CrumbRow`, `ds/Home` `HomeHeader`, `ds/PageHeader` `PageTitle`, `ds/PhoneShell` (`MenuButton`, `PhoneSearchButton`, `DrawerTitle`).

## 2026-12-18, [UI] A phone lists tasks and notifications open, without cards

- Decision: on a phone, a run of independent items is an open list: the groups of Today, Future, My tasks and a saved filter, the days of the notifications, and Home's "Up next for you" and "Recent activity" have no border, corners nor fill, and span the screen's width, their rows split by the light dividers. A card stays where several facts belong to one thing: a Kanban card, a board, a saved filter, Home's counts. Tablets and wider screens keep their cards and tables.
- Decided by: Khaled Ferjani: on a phone, Swann's Cards vs Lists rule wins (issue [#1228](https://github.com/linagora/twake-project/issues/1228))
- Why: a list in a card in the screen frames the same items twice, weighs on a small screen, and narrows each row.
- Scope: `ds/TaskTable` `TaskTableGroup`, `ds/NotificationList`, `ds/Home` `HomePanel`.

## 2026-12-18, [UI] A star is #FFCA28, and the notification settings sit beside their title

- Decision: a starred board or filter draws its star in #FFCA28, kept in the app and not in the design system for now. The notification settings button sits 8px after the "Notifications" title, at every width, and the page's actions keep the row's end.
- Decided by: Khaled Ferjani: Swann's visual details win
- Why: #FFCA28 is Twake Mail's star, as clean in dark mode as in light; a settings button beside its title reads as the title's own, where alone at the row's end it reads as the page's.
- Scope: `ds/StarIcon`, `ds/CrumbBar` `CrumbRow` (`titleAction`), `ui/boards/FavoriteButton`, `ui/agenda/FiltersScreen`, `ui/boards/Notifications`.

## 2026-12-18, [UI] A phone's create button reads "Create", and its filter chips are outlined

- Decision: below lg, the floating create button is extended: a + and "Create", 48px high, rounded 16px, 20px above the bottom. On a phone, the filter chips of Today, Future, search and the notifications are outlined, 12px medium, and the chosen one is filled with the primary color and white text. Wider screens keep their grey chips, the chosen one tinted.
- Decided by: Khaled Ferjani: on a phone, Swann's TwakeProject mobile frames win
- Why: the TwakeProject Today frames (234:2853, 234:2884) draw them so.
- Scope: `ds/PhoneShell` `PhoneFab`, `ds/PageHeader` `ChipToggleGroup` `phoneChips`, `ds/NotificationList` `FilterChips`, `ui/shell/AppShell`.

## 2026-12-18, [UI] A phone's boards page follows its frame's type

- Decision: on a phone, the boards page's section titles (Favorites, All boards) are 12px medium captions with 0.5px tracking in the secondary text colour; a board card's name is 14px medium with 0.25px tracking, its open count 12px medium with 0.5px tracking, and it drops the progress bar; the due tasks above them are an open list. The floating create button's + is 16px. Tablets and wider screens are unchanged.
- Decided by: Khaled Ferjani: on a phone, Swann's TwakeProject mobile frames win (issue [#1224](https://github.com/linagora/twake-project/issues/1224))
- Why: the TwakeProject boards frame (234:388) draws them so.
- Scope: `ds/TileGrid` `BoardCard` `CardGridTitle`, `ds/DueList`, `ui/boards/BoardsScreen`, `ui/shell/AppShell`.

## 2026-12-18, [UI] A phone's secondary text is 64 %, and a board's shelves switch on a segmented track

- Decision: on a phone, in the light scheme out of high contrast, the secondary text is Grey 900 at 0.64, as the TwakeProject frames and the other Workplace apps; it reads at 3.6:1 on white. Wider screens keep 0.75, which reads at 4.5:1, and high contrast keeps its own colours. On a wide screen, a board's Archived and Bin switch is Future's segmented track, with its icons and labels.
- Decided by: Khaled Ferjani: Swann's frames win on a phone, and his visual details on desktop (issue [#1224](https://github.com/linagora/twake-project/issues/1224))
- Why: the phone frames draw the secondary text at 64%; one segmented control across the app reads as one design.
- Scope: `ds/theme` baseline, `ds/PageHeader` (`HeaderToggleGroup` removed), `ui/boards/Archive` `ShelfSwitch`.

## 2026-12-18, [UI] An embed's phone title is one heading and no breadcrumb

- Decision: on a phone, in an embed, the board's title is a single h1 in a plain box: with no way back, it is no breadcrumb, and an embed keeps no navigation landmark, as its wider layout.
- Decided by: Khaled Ferjani
- Why: the board's name was an h1 inside an h1, and the title a navigation landmark with nothing to navigate to.
- Scope: `ds/PhoneTitle`, `ui/boards/BoardHeader` (`BoardTitle` bare on a phone).

## 2026-12-21, [UI] The design system's 64 % secondary text, grey idle views, and the open card outlined

- Decision: secondary text keeps the design system's rgba(66, 66, 68, 0.64) at every width, replacing Tasks' own 0.75; the high contrast setting is where it reads at 4.5:1. A view switch draws its idle icons in the secondary text colour. The card of the task open in the panel is outlined in blue, by one style rule rather than by each card.
- Decided by: Khaled Ferjani, with Swann Maillard (designer)
- Why: the other Workplace apps use 0.64, and a value changes in the design system, not in one app; grey idle views let the current one lead; the outline says which card the panel shows.
- Scope: `ds/theme` (`accessibleTheme`, phone override removed), `ds/PageHeader` `ViewToggleGroup`, `ds/OpenCardMark`, `ui/boards/OpenCard`, `ui/boards/TaskCard` (`data-task`).

## 2026-12-21, [UI] A board's columns take their section's status

- Decision: a started section's column is a faint blue tint over white, a completed one a faint green, the others stay grey. The title is a pill with a dot in that colour, the count beside it. An empty column says "No tasks" in grey with no dashed box, and "Add task" is a light full-width button in the column's colour.
- Decided by: Khaled Ferjani, with Swann Maillard (designer)
- Why: Swann's board design reads a column's status at a glance.
- Scope: `ds/Columns` (`Column` `tone`, `EmptyColumn`, `ColumnAddButton`), `ui/boards/columnHeading`, `ui/boards/BoardColumns`.

## 2026-12-21, [UI] A task's fields open on a click anywhere on them

- Decision: in the task panel, a click anywhere on a field's value opens its menu or editor under it, and the field highlights on hover; the "+", pencil and arrow buttons go. An unset field reads "Empty". "Assign yourself" shows while the assignees field is hovered, and always on a touch screen. The section reads as its column's pill. The "×" that removes a label or an assignee stays, one click as before.
- Decided by: Khaled Ferjani, with Swann Maillard (designer)
- Why: a calmer panel, with one way to change a field; the "×" stays so removing a chip takes no more clicks.
- Scope: `ds/FieldButton`, `ds/SidePanel` (`Property`, `propertySelectSx`), `ds/Columns` (`StatusPill`), `ui/boards/TaskProperties`, `ui/boards/TaskTagRows`, `ui/boards/Nobody`, `ui/boards/Dates`, `ui/boards/TimeTracking`, `ui/boards/Dependencies`, `ui/boards/Reminders`, locales (`task.empty`).

## 2026-12-21, [UI] A task's description is edited in place and saved once left

- Decision: a click anywhere on the description opens its editor, which reads "Add a description…" when empty; leaving the editor saves it, with no Save or Cancel button. When someone else changed it meanwhile, nothing is overwritten: the editor stays open, says so, and a Save button replaces their text.
- Decided by: Khaled Ferjani, with Swann Maillard (designer)
- Why: one way to write a description, as the task's other fields, with no text lost to a forgotten Save.
- Scope: `ui/boards/TaskPanel` (`Description`), `ds/RichText` (`onLeave`), `ds/FieldButton` (`FieldArea`), locales (`task.addDescription`).

## 2026-12-21, [UI] A quiet comment box past a phone

- Decision: past a phone, the comment box is the writer's avatar beside one line of text, with no frame. Once written in, a row under it shows "Aa", which opens the formatting tools, the Drive and emoji buttons, and a round send that turns from grey to blue once there is something to send. Markdown is a toggle among the formatting tools, in place of the Write / Markdown tabs. A phone keeps its docked composer.
- Decided by: Khaled Ferjani, with Swann Maillard (designer)
- Why: the box stays out of the way until used, as in the chat apps the designs follow.
- Scope: `ds/RichText` (`quiet`), `ds/RichTextToolbar` (`QuietTools`), `ds/DockedComposer` (`SendButton`, wide layout), `ui/boards/CommentComposer`.

## 2026-12-23, [Tech] A phone's boards page takes its type from the design system's variants

- Decision: on a phone, the page title is the design system's `h4` (22 px semibold), a section title of the boards page its `caption` at the medium weight, and a board card's name and open count their `body2` and `caption` at the medium weight, in place of sizes, weights, tracking and line heights written by hand. They draw as before.
- Decided by: agent (issue [#1224](https://github.com/linagora/twake-project/issues/1224), whose acceptance asks for tokens in place of hardcoded values), to be confirmed by Khaled Ferjani
- Why: the hand-written values copied twake-mui's own variants, which the app's regular `body2` and `caption` hid; read from the theme, they follow the design system when it changes.
- Scope: `ds/PageHeader` `PageTitle`, `ds/TileGrid` `CardGridTitle` `BoardCard`.

## 2026-12-23, [UI] A phone's top bar starts with Project's logo and name, and shows help and apps

- Decision: replaces, in "The phone bar is one row, and the phone boards home follows the phone design" (2026-12-16), "its help and apps buttons hidden", and, in "A phone's settings tabs share their row, and its account is 32 px" (2026-12-17), the 32 px account. Below lg, the top bar is 48 px with a divider under it: Project's logo (32 px, 8 px from the edge) and its name (Inter bold 20.8 px, `text.primary`) as a link home, then the search (16 px), help and apps (18 px), 16 px apart, and the 24 px account 16 px from the edge. The bar without the platform takes the same start, search and account. Wide screens are unchanged.
- Decided by: agent (issue [#1224](https://github.com/linagora/twake-project/issues/1224)), applying Khaled Ferjani's rule of 2026-12-18 that on a phone, Swann's TwakeProject mobile frames win; to be confirmed by Khaled Ferjani
- Why: the TwakeProject Mobile page's bar (banner 236:3767, name 236:3829) draws it so, where twake-bar's phone bar shows the Workplace logo alone and the app hid help and apps.
- Scope: `ds/TopBar` (`TopBar`, `PlatformBarFrame`, `PhoneBrand`, `BrandMark`), `ui/shell/AppShell` `Header`.
