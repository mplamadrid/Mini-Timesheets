import { z } from 'zod/v4';

function isValidDateString(val: string) {
  const re = /^\d{4}-\d{2}-\d{2}$/;
  if (!re.test(val)) return false;
  const date = new Date(val + 'T00:00:00Z');
  return !isNaN(date.getTime());
}

function isNotFutureDate(val: string) {
  const input = new Date(val + 'T00:00:00Z');
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return input <= today;
}

export const createEmployeeSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  hourlyRate: z.number().positive().max(9999.99),
});

export const updateEmployeeSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  hourlyRate: z.number().positive().max(9999.99).optional(),
});

export const createTimeEntrySchema = z.object({
  employeeId: z.number().int().positive(),
  date: z.string().refine(isValidDateString, 'Invalid date format (YYYY-MM-DD)')
    .refine(isNotFutureDate, 'Date cannot be in the future'),
  hours: z.number().min(0.25).max(24),
});

export const updateTimeEntrySchema = z.object({
  date: z.string().refine(isValidDateString, 'Invalid date format (YYYY-MM-DD)')
    .refine(isNotFutureDate, 'Date cannot be in the future').optional(),
  hours: z.number().min(0.25).max(24).optional(),
});

export const approvalSchema = z.object({
  employeeId: z.number().int().positive(),
  weekStart: z.string().refine(isValidDateString, 'Invalid date format (YYYY-MM-DD)'),
  status: z.enum(['approved', 'rejected']),
});
