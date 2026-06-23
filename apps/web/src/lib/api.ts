const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    public code: string,
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json();
    throw new ApiError(body.code || 'UNKNOWN', res.status, body.message || 'Unknown error');
  }

  return res.json();
}

export const api = {
  employees: {
    list: (showInactive = false) =>
      request<import('@mini-timesheets/shared').Employee[]>(`/api/employees?showInactive=${showInactive}`),
    get: (id: number) =>
      request<import('@mini-timesheets/shared').Employee>(`/api/employees/${id}`),
    create: (data: import('@mini-timesheets/shared').CreateEmployeeInput) =>
      request<import('@mini-timesheets/shared').Employee>('/api/employees', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: import('@mini-timesheets/shared').UpdateEmployeeInput) =>
      request<import('@mini-timesheets/shared').Employee>(`/api/employees/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    deactivate: (id: number) =>
      request<import('@mini-timesheets/shared').Employee>(`/api/employees/${id}`, {
        method: 'DELETE',
      }),
    reactivate: (id: number) =>
      request<import('@mini-timesheets/shared').Employee>(`/api/employees/${id}/reactivate`, {
        method: 'POST',
      }),
  },
  timeEntries: {
    list: (employeeId: number) =>
      request<import('@mini-timesheets/shared').TimeEntry[]>(`/api/time-entries/employee/${employeeId}`),
    create: (data: import('@mini-timesheets/shared').CreateTimeEntryInput) =>
      request<import('@mini-timesheets/shared').TimeEntry>('/api/time-entries', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: number, data: import('@mini-timesheets/shared').UpdateTimeEntryInput) =>
      request<import('@mini-timesheets/shared').TimeEntry>(`/api/time-entries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    delete: (id: number) =>
      request<{ success: boolean }>(`/api/time-entries/${id}`, {
        method: 'DELETE',
      }),
  },
  weeklySummary: {
    get: (weekStart: string) =>
      request<import('@mini-timesheets/shared').WeeklySummary[]>(`/api/weekly-summary?weekStart=${weekStart}`),
    approve: (data: import('@mini-timesheets/shared').ApprovalInput) =>
      request<import('@mini-timesheets/shared').WeeklyApproval>('/api/weekly-summary/approve', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
};
