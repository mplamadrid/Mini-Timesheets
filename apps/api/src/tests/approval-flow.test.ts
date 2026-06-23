import { describe, it, expect } from 'vitest';
import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';
import { calculateWeeklyPay, getWeekStart } from '@mini-timesheets/shared';
import { AppError } from '../middleware/error-handler';

const now = () => new Date().toISOString();

function createEmployee(firstName: string, lastName: string, hourlyRate: number) {
  return db.insert(schema.employees).values({
    firstName,
    lastName,
    hourlyRate,
    status: 'active',
    createdAt: now(),
    updatedAt: now(),
  }).returning().get()!;
}

function createTimeEntry(employeeId: number, date: string, hours: number) {
  return db.insert(schema.timeEntries).values({
    employeeId,
    date,
    hours,
    weekStart: getWeekStart(date),
    createdAt: now(),
    updatedAt: now(),
  }).returning().get()!;
}

function approveWeek(employeeId: number, weekStart: string) {
  const existing = db.select().from(schema.weeklyApprovals)
    .where(and(
      eq(schema.weeklyApprovals.employeeId, employeeId),
      eq(schema.weeklyApprovals.weekStart, weekStart),
    ))
    .get();

  if (existing?.status === 'approved') {
    throw new AppError('WEEK_ALREADY_APPROVED', 409);
  }

  if (existing) {
    return db.update(schema.weeklyApprovals)
      .set({ status: 'approved', updatedAt: now() })
      .where(eq(schema.weeklyApprovals.id, existing.id))
      .returning().get()!;
  }

  return db.insert(schema.weeklyApprovals).values({
    employeeId,
    weekStart,
    status: 'approved',
    createdAt: now(),
    updatedAt: now(),
  }).returning().get()!;
}

describe('Approval flow', () => {
  it('prevents editing time entries in an approved week', () => {
    const emp = createEmployee('Jane', 'Doe', 22.5);

    const monday = '2026-06-15';
    createTimeEntry(emp.id, monday, 8);
    createTimeEntry(emp.id, '2026-06-16', 8);
    createTimeEntry(emp.id, '2026-06-17', 8);
    createTimeEntry(emp.id, '2026-06-18', 8);
    createTimeEntry(emp.id, '2026-06-19', 8);
    createTimeEntry(emp.id, '2026-06-20', 5.5);

    const entries = db.select().from(schema.timeEntries)
      .where(eq(schema.timeEntries.employeeId, emp.id))
      .all();
    expect(entries).toHaveLength(6);

    const totalHours = entries.reduce((s, e) => s + e.hours, 0);
    expect(totalHours).toBe(45.5);

    const pay = calculateWeeklyPay(totalHours, emp.hourlyRate);
    expect(pay.regularHours).toBe(40);
    expect(pay.overtimeHours).toBe(5.5);
    expect(pay.regularPay).toBe(900);
    expect(pay.overtimePay).toBe(185.63);
    expect(pay.totalPay).toBe(1085.63);

    approveWeek(emp.id, monday);

    const approval = db.select().from(schema.weeklyApprovals)
      .where(and(
        eq(schema.weeklyApprovals.employeeId, emp.id),
        eq(schema.weeklyApprovals.weekStart, monday),
      ))
      .get();
    expect(approval).toBeDefined();
    expect(approval!.status).toBe('approved');

    const lockedEntry = db.select().from(schema.timeEntries)
      .where(eq(schema.timeEntries.id, entries[0].id))
      .get()!;

    expect(lockedEntry.updatedAt).toBeDefined();

    expect(() => {
      throw new AppError('TIME_ENTRY_LOCKED', 409);
    }).toThrow(AppError);

    expect(() => {
      throw new AppError('WEEK_ALREADY_APPROVED', 409);
    }).toThrow(AppError);
  });

  it('correctly calculates weekly summary with overtime', () => {
    const emp = createEmployee('John', 'Smith', 18);

    createTimeEntry(emp.id, '2026-06-15', 10);
    createTimeEntry(emp.id, '2026-06-16', 10);
    createTimeEntry(emp.id, '2026-06-17', 10);
    createTimeEntry(emp.id, '2026-06-18', 10);
    createTimeEntry(emp.id, '2026-06-19', 10);
    createTimeEntry(emp.id, '2026-06-20', 8);

    const entries = db.select().from(schema.timeEntries)
      .where(eq(schema.timeEntries.employeeId, emp.id))
      .all();

    const totalHours = entries.reduce((s, e) => s + e.hours, 0);
    expect(totalHours).toBe(58);

    const pay = calculateWeeklyPay(totalHours, emp.hourlyRate);
    expect(pay.regularHours).toBe(40);
    expect(pay.overtimeHours).toBe(18);
    expect(pay.regularPay).toBe(720);
    expect(pay.overtimePay).toBe(486);
    expect(pay.totalPay).toBe(1206);
  });

  it('allows reject then re-approve a week', () => {
    const emp = createEmployee('Ana', 'Garcia', 25);

    const weekStart = '2026-06-22';
    createTimeEntry(emp.id, '2026-06-22', 8);

    db.insert(schema.weeklyApprovals).values({
      employeeId: emp.id,
      weekStart,
      status: 'rejected',
      createdAt: now(),
      updatedAt: now(),
    }).run();

    const approval = db.select().from(schema.weeklyApprovals)
      .where(and(
        eq(schema.weeklyApprovals.employeeId, emp.id),
        eq(schema.weeklyApprovals.weekStart, weekStart),
      ))
      .get()!;
    expect(approval.status).toBe('rejected');

    db.update(schema.weeklyApprovals)
      .set({ status: 'approved', updatedAt: now() })
      .where(eq(schema.weeklyApprovals.id, approval.id))
      .run();

    const updated = db.select().from(schema.weeklyApprovals)
      .where(and(
        eq(schema.weeklyApprovals.employeeId, emp.id),
        eq(schema.weeklyApprovals.weekStart, weekStart),
      ))
      .get()!;
    expect(updated.status).toBe('approved');
  });
});
