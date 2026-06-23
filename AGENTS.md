# Mini Timesheets — Project Conventions

## Project
Mini Timesheets — a monorepo with apps/api (Hono + Drizzle + SQLite), apps/web (Next.js 16), and packages/shared (headless types, schemas, calculations).

## Tech Stack
- **Runtime**: Node.js, TypeScript (strict)
- **Monorepo**: pnpm workspaces
- **API**: Hono 4, Drizzle ORM, better-sqlite3, Zod v4
- **Web**: Next.js 16 (App Router), Tailwind CSS v4, @tanstack/react-query
- **Shared**: Zod schemas, calculation logic, type definitions, i18n error messages
- **Tests**: Vitest

## Commands
- `pnpm dev:api` — Start API server (port 3001)
- `pnpm dev:web` — Start web dev server (port 3000)
- `pnpm test` — Run all tests
- `pnpm db:generate` — Generate SQLite migration
- `pnpm db:migrate` — Apply migration

## Conventions
- Shared package is platform-agnostic (no React, no window, no framework code)
- All API errors use consistent envelope: `{ code, status, message }`
- API supports i18n via Accept-Language header (en/es)
- Soft-delete employees (deactivatedAt timestamp, not row deletion)
- Overtime calculation must live in shared package
- Zod schemas in shared package used by both API and web for validation
