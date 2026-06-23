import { Hono } from 'hono';
import { eq, and } from 'drizzle-orm';
import { db, schema } from '../db';
import {
  createTimeEntrySchema,
  updateTimeEntrySchema,
  getWeekStart,
} from '@mini-timesheets/shared';
import { AppError } from '../middleware/error-handler';
import { validate } from '../middleware/validate';

const timeEntriesRouter = new Hono();

const now = () => new Date().toISOString();

timeEntriesRouter.get('/employee/:employeeId', (c) => {
  const employeeId = Number(c.req.param('employeeId'));

  const result = db.select().from(schema.timeEntries)
    .where(eq(schema.timeEntries.employeeId, employeeId))
    .orderBy(schema.timeEntries.date)
    .all();

  return c.json(result.map(mapTimeEntry));
});

timeEntriesRouter.post('/', validate('json', createTimeEntrySchema), (c) => {
  const data = c.req.valid('json');

  const employee = db.select().from(schema.employees)
    .where(eq(schema.employees.id, data.employeeId))
    .get();
  if (!employee) throw new AppError('EMPLOYEE_NOT_FOUND', 404);
  if (employee.status === 'inactive') throw new AppError('EMPLOYEE_INACTIVE', 400);

  const weekStart = getWeekStart(data.date);
  const ts = now();

  const result = db.insert(schema.timeEntries).values({
    employeeId: data.employeeId,
    date: data.date,
    hours: data.hours,
    weekStart,
    createdAt: ts,
    updatedAt: ts,
  }).returning().get();

  return c.json(mapTimeEntry(result), 201);
});

timeEntriesRouter.patch('/:id', validate('json', updateTimeEntrySchema), (c) => {
  const id = Number(c.req.param('id'));

  const existing = db.select().from(schema.timeEntries)
    .where(eq(schema.timeEntries.id, id))
    .get();
  if (!existing) throw new AppError('TIME_ENTRY_NOT_FOUND', 404);

  const approval = db.select().from(schema.weeklyApprovals)
    .where(and(
      eq(schema.weeklyApprovals.employeeId, existing.employeeId),
      eq(schema.weeklyApprovals.weekStart, existing.weekStart),
    ))
    .get();
  if (approval && approval.status === 'approved') {
    throw new AppError('TIME_ENTRY_LOCKED', 409);
  }

  const data = c.req.valid('json');
  const ts = now();

  const weekStart = data.date ? getWeekStart(data.date) : existing.weekStart;

  const result = db.update(schema.timeEntries)
    .set({
      ...(data.date !== undefined && { date: data.date, weekStart }),
      ...(data.hours !== undefined && { hours: data.hours }),
      updatedAt: ts,
    })
    .where(eq(schema.timeEntries.id, id))
    .returning()
    .get();

  return c.json(mapTimeEntry(result));
});

timeEntriesRouter.delete('/:id', (c) => {
  const id = Number(c.req.param('id'));

  const existing = db.select().from(schema.timeEntries)
    .where(eq(schema.timeEntries.id, id))
    .get();
  if (!existing) throw new AppError('TIME_ENTRY_NOT_FOUND', 404);

  const approval = db.select().from(schema.weeklyApprovals)
    .where(and(
      eq(schema.weeklyApprovals.employeeId, existing.employeeId),
      eq(schema.weeklyApprovals.weekStart, existing.weekStart),
    ))
    .get();
  if (approval && approval.status === 'approved') {
    throw new AppError('TIME_ENTRY_LOCKED', 409);
  }

  db.delete(schema.timeEntries)
    .where(eq(schema.timeEntries.id, id))
    .run();

  return c.json({ success: true });
});

function mapTimeEntry(e: typeof schema.timeEntries.$inferSelect) {
  return {
    id: e.id,
    employeeId: e.employeeId,
    date: e.date,
    hours: e.hours,
    weekStart: e.weekStart,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}

export default timeEntriesRouter;
