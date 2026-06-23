import { Hono } from 'hono';
import { eq, and } from 'drizzle-orm';
import { db, schema } from '../db';
import {
  approvalSchema,
  calculateWeeklyPay,
} from '@mini-timesheets/shared';
import type { WeeklySummary, ApprovalStatus } from '@mini-timesheets/shared';
import { AppError } from '../middleware/error-handler';
import { validate } from '../middleware/validate';

const weeklyRouter = new Hono();

const now = () => new Date().toISOString();

weeklyRouter.get('/', (c) => {
  const weekStart = c.req.query('weekStart');
  if (!weekStart) {
    return c.json({ error: 'weekStart query parameter is required' }, 400);
  }

  const allEmployees = db.select().from(schema.employees).all();
  const summaries: WeeklySummary[] = allEmployees.map((emp) =>
    buildWeeklySummary(emp, weekStart)
  );

  return c.json(summaries);
});

weeklyRouter.get('/employee/:employeeId', (c) => {
  const employeeId = Number(c.req.param('employeeId'));
  const weekStart = c.req.query('weekStart');
  if (!weekStart) {
    return c.json({ error: 'weekStart query parameter is required' }, 400);
  }

  const employee = db.select().from(schema.employees)
    .where(eq(schema.employees.id, employeeId))
    .get();
  if (!employee) throw new AppError('EMPLOYEE_NOT_FOUND', 404);

  return c.json(buildWeeklySummary(employee, weekStart));
});

weeklyRouter.post('/approve', validate('json', approvalSchema), (c) => {
  const data = c.req.valid('json');

  const employee = db.select().from(schema.employees)
    .where(eq(schema.employees.id, data.employeeId))
    .get();
  if (!employee) throw new AppError('EMPLOYEE_NOT_FOUND', 404);

  const existingApproval = db.select().from(schema.weeklyApprovals)
    .where(and(
      eq(schema.weeklyApprovals.employeeId, data.employeeId),
      eq(schema.weeklyApprovals.weekStart, data.weekStart),
    ))
    .get();

  if (existingApproval && existingApproval.status === 'approved') {
    throw new AppError('WEEK_ALREADY_APPROVED', 409);
  }

  const ts = now();

  if (existingApproval) {
    const result = db.update(schema.weeklyApprovals)
      .set({ status: data.status, updatedAt: ts })
      .where(eq(schema.weeklyApprovals.id, existingApproval.id))
      .returning()
      .get();

    return c.json(mapApproval(result));
  }

  const result = db.insert(schema.weeklyApprovals)
    .values({
      employeeId: data.employeeId,
      weekStart: data.weekStart,
      status: data.status,
      createdAt: ts,
      updatedAt: ts,
    })
    .returning()
    .get();

  return c.json(mapApproval(result), 201);
});

function buildWeeklySummary(
  employee: typeof schema.employees.$inferSelect,
  weekStart: string,
): WeeklySummary {
  const entries = db.select().from(schema.timeEntries)
    .where(and(
      eq(schema.timeEntries.employeeId, employee.id),
      eq(schema.timeEntries.weekStart, weekStart),
    ))
    .all();

  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const pay = calculateWeeklyPay(totalHours, employee.hourlyRate);

  const approval = db.select().from(schema.weeklyApprovals)
    .where(and(
      eq(schema.weeklyApprovals.employeeId, employee.id),
      eq(schema.weeklyApprovals.weekStart, weekStart),
    ))
    .get();

  return {
    employee: {
      id: employee.id,
      firstName: employee.firstName,
      lastName: employee.lastName,
      hourlyRate: employee.hourlyRate,
      status: employee.status as 'active' | 'inactive',
      deactivatedAt: employee.deactivatedAt,
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
    },
    weekStart,
    totalHours,
    regularHours: pay.regularHours,
    overtimeHours: pay.overtimeHours,
    regularPay: pay.regularPay,
    overtimePay: pay.overtimePay,
    totalPay: pay.totalPay,
    status: (approval?.status ?? 'pending') as ApprovalStatus,
  };
}

function mapApproval(a: typeof schema.weeklyApprovals.$inferSelect) {
  return {
    id: a.id,
    employeeId: a.employeeId,
    weekStart: a.weekStart,
    status: a.status,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  };
}

export default weeklyRouter;
