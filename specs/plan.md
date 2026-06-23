# Mini Timesheets — Build Plan

## Overview
Timesheet tracker: employee roster → log hours → weekly summary with overtime calculation + approval flow.

## Architecture

```
repo/
├── apps/
│   ├── api/          Hono + Drizzle + better-sqlite3
│   └── web/          Next.js 16 + Tailwind v4 + React Query
└── packages/
    └── shared/       Types, Zod schemas, calculateWeeklyPay, i18n errors
```

### Database (SQLite via Drizzle)

- **employees**: id, first_name, last_name, hourly_rate, status, deactivated_at, created_at, updated_at
- **time_entries**: id, employee_id, date, hours, week_start (denormalized), created_at, updated_at
- **weekly_approvals**: id, employee_id, week_start, status (pending/approved/rejected), created_at, updated_at
  - Unique index on (employee_id, week_start)

### Shared Package (`packages/shared`)

- `types.ts` — Employee, TimeEntry, WeeklySummary, WeeklyPay, ApprovalStatus, ErrorEnvelope
- `schemas.ts` — Zod v4 schemas for create/update employee, time entry, approval
- `calculations.ts` — `calculateWeeklyPay(hours, hourlyRate)` → `WeeklyPay`
- `calculations.test.ts` — Unit tests for edge cases (40h, overtime, decimals, 0h)
- `errors.ts` — i18n error messages (en/es), `createError()` helper

### API Routes (`apps/api`)

All return consistent error envelope: `{ code, status, message }`

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/employees | List (query: ?showInactive=true) |
| POST | /api/employees | Create |
| PATCH | /api/employees/:id | Update |
| DELETE | /api/employees/:id | Soft delete |
| POST | /api/employees/:id/reactivate | Reactivate |
| GET | /api/time-entries/employee/:id | List for employee |
| POST | /api/time-entries | Create (validates active employee, hours, future dates) |
| PATCH | /api/time-entries/:id | Update (locked if week approved) |
| DELETE | /api/time-entries/:id | Delete (locked if week approved) |
| GET | /api/weekly-summary?weekStart= | All summaries for a week |
| POST | /api/weekly-summary/approve | Approve/reject |

### Web Client (`apps/web`)

Three screens:
1. `/employees` — list + create/edit form + deactivate/reactivate
2. `/time-entries?employeeId=X` — log time, date picker, hours input
3. `/weekly-summary?weekStart=YYYY-MM-DD` — week picker, per-employee cards, approve/reject

### Tests

- Shared: 11 unit tests for `calculateWeeklyPay` and `getWeekStart`
- API: 3 integration tests (approval locks entries, weekly summary calculation, reject→re-approve)
