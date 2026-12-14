<p align="center">
  <a href="https://github.com/linagora/twake-tasks">
    <img src="manifest/icon.svg" alt="Twake Project logo" width="96" height="96">
  </a>
</p>

<h1 align="center">Twake Project</h1>

<p align="center">
  <b>Open-source task management for Twake Workplace.</b>
  <br />
  Share boards and tasks with your team, on servers you run.
  <br />
  <br />
  <a href="https://twake.app">Website</a>
  ·
  <a href="docs/README.md">Documentation</a>
  ·
  <a href="https://github.com/linagora/twake-tasks/issues">Issues</a>
  ·
  <a href="https://github.com/linagora/twake-tasks/releases">Releases</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/linagora/twake-tasks?label=License" alt="License"></a>
  <a href="https://github.com/linagora/twake-tasks/actions/workflows/backend-push.yml"><img src="https://github.com/linagora/twake-tasks/actions/workflows/backend-push.yml/badge.svg" alt="Backend"></a>
  <a href="https://github.com/linagora/twake-tasks/actions/workflows/frontend-push.yml"><img src="https://github.com/linagora/twake-tasks/actions/workflows/frontend-push.yml/badge.svg" alt="Frontend"></a>
  <a href="https://github.com/linagora/twake-tasks/actions/workflows/codeql.yml"><img src="https://github.com/linagora/twake-tasks/actions/workflows/codeql.yml/badge.svg" alt="CodeQL"></a>
  <a href="https://github.com/linagora/twake-tasks/graphs/contributors"><img src="https://img.shields.io/github/contributors/linagora/twake-tasks?label=Contributors" alt="Contributors"></a>
</p>

![A Twake Project board](docs/images/board.png)

## About

Twake Project is the task manager of [Twake Workplace](https://twake.app), the open-source digital workplace by [LINAGORA](https://linagora.com). It runs on its own, or inside TwakeSpace with a project for each space.

<p align="center">
  <img src="docs/images/task.png" alt="A task open next to its board" width="49%">
  <img src="docs/images/progress.png" alt="The progress view of a board" width="49%">
</p>

## Features

- Projects hold boards, labels and members. Members are viewers, editors or admins, and each person has a private Inbox.
- Boards show as columns, a list, a Gantt timeline or a calendar. Each person picks their own layout.
- Tasks have assignees, labels, priorities, due dates, sub-tasks, reminders and repeats, and a history of their changes.
- Comments take Markdown, emoji reactions and `@` mentions. People follow tasks and get notified in the app or by email.
- Today, Upcoming, My tasks and saved filters find work across every board. Search finds tasks by key, title or description.
- Boards import from CSV, such as an export from Trello or Planner, and export back to CSV.
- Boards update live across tabs and people.
- The app speaks English, French, German, Spanish, Italian, Russian and Vietnamese.

The full list is in [features](docs/features.md).

## Getting started

You need Node 24 and Docker.

```bash
git clone https://github.com/linagora/twake-tasks.git
cd twake-tasks
npm ci
docker compose up -d
cp apps/backend/.env.example apps/backend/.env
```

Set `OIDC_CLIENT_SECRET` in `apps/backend/.env`, and put your SSO settings in `apps/frontend/public/.env.js` ([example](docs/development.md#run-the-app)). Then start both apps and open http://localhost:3000:

```bash
npm run dev -w @twake-tasks/backend
npm run dev -w @twake-tasks/frontend
```

The repository holds the frontend (React, served by nginx) in `apps/frontend`, the backend (Fastify, PostgreSQL, RabbitMQ) in `apps/backend`, and the end to end suite in `e2e`. The [architecture](docs/architecture.md) page explains how they fit together.

## Self-hosting

Each release publishes two images:

- `ghcr.io/linagora/twake-tasks-backend`
- `ghcr.io/linagora/twake-tasks-frontend`

The backend needs PostgreSQL, RabbitMQ and an OpenID Connect provider. Start with [deployment](docs/deployment.md), then [dependencies](docs/dependencies.md) and [configuration](docs/configuration.md).

## Integrations

- TwakeSpace embeds the app and gives each space a managed project ([modes](docs/modes.md)).
- Other Workplace apps create a task with the cozy-stack intent `CREATE com.twake.tasks` ([intents](docs/modes.md#cozy-stack-intents)).
- The backend consumes and publishes RabbitMQ events ([events](docs/events.md)).

## Contributing

Bug reports and feature requests go to [issues](https://github.com/linagora/twake-tasks/issues). For code, read [development](docs/development.md), and run `npm run check` before you open a pull request: it is what CI runs.

## License

Twake Project is free software, released under the [GNU Affero General Public License v3.0](LICENSE).

Made by [LINAGORA](https://linagora.com).
