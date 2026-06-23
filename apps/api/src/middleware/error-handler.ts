import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { getErrorMessage } from '@mini-timesheets/shared';

export class AppError extends Error {
  constructor(
    public code: string,
    public status: number,
  ) {
    super(code);
  }
}

export function errorHandler(err: Error, c: Context) {
  const locale = c.req.header('Accept-Language') || 'en';

  if (err instanceof AppError) {
    return c.json({
      code: err.code,
      status: err.status,
      message: getErrorMessage(err.code, locale),
    }, err.status as 400 | 404 | 409 | 500);
  }

  if (err instanceof HTTPException) {
    return c.json({
      code: 'HTTP_ERROR',
      status: err.status,
      message: err.message,
    }, err.status);
  }

  return c.json({
    code: 'INTERNAL_ERROR',
    status: 500,
    message: getErrorMessage('INTERNAL_ERROR', locale),
  }, 500);
}
