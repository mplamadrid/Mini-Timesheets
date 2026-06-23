import { Hono } from 'hono';
import { eq } from 'drizzle-orm';
import { db, schema } from '../db';
import {
  createEmployeeSchema,
  updateEmployeeSchema,
} from '@mini-timesheets/shared';
import { AppError } from '../middleware/error-handler';
import { validate } from '../middleware/validate';

const employeesRouter = new Hono();

const now = () => new Date().toISOString();

employeesRouter.get('/', (c) => {
  const showInactive = c.req.query('showInactive') === 'true';

  const result = db.select().from(schema.employees)
    .where(showInactive ? undefined : eq(schema.employees.status, 'active'))
    .all();

  return c.json(result.map(mapEmployee));
});

employeesRouter.get('/:id', (c) => {
  const id = Number(c.req.param('id'));
  const result = db.select().from(schema.employees)
    .where(eq(schema.employees.id, id))
    .get();

  if (!result) throw new AppError('EMPLOYEE_NOT_FOUND', 404);

  return c.json(mapEmployee(result));
});

employeesRouter.post('/',   validate('json', createEmployeeSchema), (c) => {
  const data = c.req.valid('json');
  const ts = now();

  const result = db.insert(schema.employees).values({
    firstName: data.firstName,
    lastName: data.lastName,
    hourlyRate: data.hourlyRate,
    status: 'active',
    createdAt: ts,
    updatedAt: ts,
  }).returning().get();

  return c.json(mapEmployee(result), 201);
});

employeesRouter.patch('/:id', validate('json', updateEmployeeSchema), (c) => {
  const id = Number(c.req.param('id'));
  const data = c.req.valid('json');

  const existing = db.select().from(schema.employees)
    .where(eq(schema.employees.id, id))
    .get();
  if (!existing) throw new AppError('EMPLOYEE_NOT_FOUND', 404);

  const ts = now();
  const result = db.update(schema.employees)
    .set({
      ...(data.firstName !== undefined && { firstName: data.firstName }),
      ...(data.lastName !== undefined && { lastName: data.lastName }),
      ...(data.hourlyRate !== undefined && { hourlyRate: data.hourlyRate }),
      updatedAt: ts,
    })
    .where(eq(schema.employees.id, id))
    .returning()
    .get();

  return c.json(mapEmployee(result));
});

employeesRouter.delete('/:id', (c) => {
  const id = Number(c.req.param('id'));

  const existing = db.select().from(schema.employees)
    .where(eq(schema.employees.id, id))
    .get();
  if (!existing) throw new AppError('EMPLOYEE_NOT_FOUND', 404);

  const ts = now();
  const result = db.update(schema.employees)
    .set({
      status: 'inactive',
      deactivatedAt: ts,
      updatedAt: ts,
    })
    .where(eq(schema.employees.id, id))
    .returning()
    .get();

  return c.json(mapEmployee(result));
});

employeesRouter.post('/:id/reactivate', (c) => {
  const id = Number(c.req.param('id'));

  const existing = db.select().from(schema.employees)
    .where(eq(schema.employees.id, id))
    .get();
  if (!existing) throw new AppError('EMPLOYEE_NOT_FOUND', 404);

  const ts = now();
  const result = db.update(schema.employees)
    .set({
      status: 'active',
      deactivatedAt: null,
      updatedAt: ts,
    })
    .where(eq(schema.employees.id, id))
    .returning()
    .get();

  return c.json(mapEmployee(result));
});

function mapEmployee(e: typeof schema.employees.$inferSelect) {
  return {
    id: e.id,
    firstName: e.firstName,
    lastName: e.lastName,
    hourlyRate: e.hourlyRate,
    status: e.status,
    deactivatedAt: e.deactivatedAt,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}

export default employeesRouter;
