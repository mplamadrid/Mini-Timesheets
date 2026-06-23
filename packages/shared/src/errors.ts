import type { ErrorEnvelope } from './types';

const errorMessages: Record<string, { en: string; es: string }> = {
  EMPLOYEE_NOT_FOUND: {
    en: 'Employee not found',
    es: 'Empleado no encontrado',
  },
  EMPLOYEE_INACTIVE: {
    en: 'Cannot create time entries for an inactive employee',
    es: 'No se pueden crear registros de tiempo para un empleado inactivo',
  },
  TIME_ENTRY_NOT_FOUND: {
    en: 'Time entry not found',
    es: 'Registro de tiempo no encontrado',
  },
  TIME_ENTRY_LOCKED: {
    en: 'Cannot modify a time entry in an approved week',
    es: 'No se puede modificar un registro de tiempo en una semana aprobada',
  },
  WEEK_ALREADY_APPROVED: {
    en: 'This week is already approved for this employee',
    es: 'Esta semana ya está aprobada para este empleado',
  },
  VALIDATION_ERROR: {
    en: 'Validation error',
    es: 'Error de validación',
  },
  APPROVAL_NOT_FOUND: {
    en: 'Approval record not found',
    es: 'Registro de aprobación no encontrado',
  },
  INTERNAL_ERROR: {
    en: 'Internal server error',
    es: 'Error interno del servidor',
  },
};

export function getErrorMessage(code: string, locale: string): string {
  const messages = errorMessages[code];
  if (!messages) {
    return code;
  }
  return locale.startsWith('es') ? messages.es : messages.en;
}

export function createError(code: string, status: number, locale: string): ErrorEnvelope {
  return {
    code,
    status,
    message: getErrorMessage(code, locale),
  };
}
