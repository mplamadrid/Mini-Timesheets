# Mini Timesheets

A full-stack timesheet tracker built for a technical assessment. Monorepo with an API (Hono + Drizzle + SQLite), a shared package, and a web client (Next.js 16).

## Prerequisites

- Node.js >= 20
- pnpm >= 10 (`npm install -g pnpm`)

## Setup

```bash
# Install dependencies
pnpm install

# Run database migrations
pnpm db:migrate

# Start API server (port 3001)
pnpm dev:api

# In another terminal, start web app (port 3000)
pnpm dev:web
```

Open http://localhost:3000 in your browser.

## Running tests

```bash
pnpm test
```

## Project structure

```
mini-timesheets/
├── apps/
│   ├── api/              Hono + Drizzle + SQLite backend
│   │   ├── src/
│   │   │   ├── db/       Schema, connection, migrations
│   │   │   ├── routes/   employees, time-entries, weekly-summary
│   │   │   ├── middleware/ error handler, validation wrapper
│   │   │   └── tests/    Integration tests
│   │   └── data/         SQLite database file
│   └── web/              Next.js 16 + Tailwind v4 + React Query
│       └── src/
│           ├── app/      Pages (employees, time-entries, weekly-summary)
│           ├── hooks/    React Query hooks
│           └── lib/      API client
└── packages/
    └── shared/           Types, Zod schemas, overtime calculation, i18n
        └── src/
            ├── types.ts
            ├── schemas.ts
            ├── calculations.ts
            └── errors.ts
```

## Features

- **Employees**: Create, edit, soft-delete (deactivate), reactivate
- **Time entries**: Log hours per day (0.25–24h, no future dates)
- **Overtime calculation**: Hours > 40 in a week = 1.5× rate (in shared package)
- **Weekly summary**: Per-employee view with regular/overtime hours and pay
- **Approval flow**: Approve/reject weeks; approved weeks lock time entries
- **i18n**: API error messages in English and Spanish (Accept-Language header)
- **Consistent error envelope**: `{ code, status, message }` on all errors

## Tech stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js + TypeScript |
| Monorepo | pnpm workspaces |
| API | Hono 4 + Drizzle ORM + better-sqlite3 |
| Web | Next.js 16 (App Router) + Tailwind CSS v4 |
| State | @tanstack/react-query |
| Validation | Zod v4 (shared between API and web) |
| Tests | Vitest |
