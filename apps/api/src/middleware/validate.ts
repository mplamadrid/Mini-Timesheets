import { zValidator as honoValidator } from '@hono/zod-validator';
import type { ZodSchema } from 'zod/v4';
import type { ValidationTargets } from 'hono';

export function validate<T extends ZodSchema>(
  target: keyof ValidationTargets,
  schema: T,
) {
  return honoValidator(target, schema, (result, c) => {
    if (!result.success) {
      const locale = c.req.header('Accept-Language') || 'en';
      const message = locale.startsWith('es')
        ? 'Error de validación'
        : 'Validation error';

      return c.json({
        code: 'VALIDATION_ERROR',
        status: 400,
        message,
        details: result.error.issues.map((i: { path: (string | number)[]; message: string }) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      }, 400);
    }
  });
}
