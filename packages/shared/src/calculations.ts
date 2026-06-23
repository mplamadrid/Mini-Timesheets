import type { WeeklyPay } from './types';

export function getWeekStart(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const dayStr = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${dayStr}`;
}

export function calculateWeeklyPay(totalHours: number, hourlyRate: number): WeeklyPay {
  const regularHours = Math.min(totalHours, 40);
  const overtimeHours = Math.max(0, totalHours - 40);
  const regularPay = round(regularHours * hourlyRate);
  const overtimePay = round(overtimeHours * hourlyRate * 1.5);
  const totalPay = round(regularPay + overtimePay);

  return { regularHours, overtimeHours, regularPay, overtimePay, totalPay };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
