export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  hourlyRate: number;
  status: 'active' | 'inactive';
  deactivatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeInput {
  firstName: string;
  lastName: string;
  hourlyRate: number;
}

export interface UpdateEmployeeInput {
  firstName?: string;
  lastName?: string;
  hourlyRate?: number;
}

export interface TimeEntry {
  id: number;
  employeeId: number;
  date: string;
  hours: number;
  weekStart: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTimeEntryInput {
  employeeId: number;
  date: string;
  hours: number;
}

export interface UpdateTimeEntryInput {
  date?: string;
  hours?: number;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface WeeklyApproval {
  id: number;
  employeeId: number;
  weekStart: string;
  status: ApprovalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalInput {
  employeeId: number;
  weekStart: string;
  status: 'approved' | 'rejected';
}

export interface WeeklyPay {
  regularHours: number;
  overtimeHours: number;
  regularPay: number;
  overtimePay: number;
  totalPay: number;
}

export interface WeeklySummary {
  employee: Employee;
  weekStart: string;
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  regularPay: number;
  overtimePay: number;
  totalPay: number;
  status: ApprovalStatus;
}

export interface ErrorEnvelope {
  code: string;
  status: number;
  message: string;
}
