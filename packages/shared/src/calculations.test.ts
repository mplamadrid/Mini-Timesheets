import { describe, it, expect } from 'vitest';
import { calculateWeeklyPay, getWeekStart } from './calculations';

describe('getWeekStart', () => {
  it('returns Monday for a Wednesday', () => {
    expect(getWeekStart('2026-06-17')).toBe('2026-06-15');
  });

  it('returns Monday for a Monday', () => {
    expect(getWeekStart('2026-06-15')).toBe('2026-06-15');
  });

  it('returns Monday for a Sunday', () => {
    expect(getWeekStart('2026-06-21')).toBe('2026-06-15');
  });

  it('handles year boundary', () => {
    expect(getWeekStart('2027-01-01')).toBe('2026-12-28');
  });
});

describe('calculateWeeklyPay', () => {
  it('calculates pay for exactly 40 hours (no overtime)', () => {
    const result = calculateWeeklyPay(40, 20);
    expect(result.regularHours).toBe(40);
    expect(result.overtimeHours).toBe(0);
    expect(result.regularPay).toBe(800);
    expect(result.overtimePay).toBe(0);
    expect(result.totalPay).toBe(800);
  });

  it('calculates pay for under 40 hours (no overtime)', () => {
    const result = calculateWeeklyPay(32, 20);
    expect(result.regularHours).toBe(32);
    expect(result.overtimeHours).toBe(0);
    expect(result.regularPay).toBe(640);
    expect(result.overtimePay).toBe(0);
    expect(result.totalPay).toBe(640);
  });

  it('calculates pay for 0 hours', () => {
    const result = calculateWeeklyPay(0, 20);
    expect(result.regularHours).toBe(0);
    expect(result.overtimeHours).toBe(0);
    expect(result.regularPay).toBe(0);
    expect(result.overtimePay).toBe(0);
    expect(result.totalPay).toBe(0);
  });

  it('calculates overtime correctly (45.5 hours)', () => {
    const result = calculateWeeklyPay(45.5, 20);
    expect(result.regularHours).toBe(40);
    expect(result.overtimeHours).toBe(5.5);
    expect(result.regularPay).toBe(800);
    expect(result.overtimePay).toBe(165);
    expect(result.totalPay).toBe(965);
  });

  it('calculates overtime with decimal hours and non-integer rate', () => {
    const result = calculateWeeklyPay(41.25, 22.5);
    expect(result.regularHours).toBe(40);
    expect(result.overtimeHours).toBe(1.25);
    expect(result.regularPay).toBe(900);
    expect(result.overtimePay).toBe(42.19);
    expect(result.totalPay).toBe(942.19);
  });

  it('handles all overtime (no regular hours is impossible in a week but handles edge)', () => {
    const result = calculateWeeklyPay(60, 15);
    expect(result.regularHours).toBe(40);
    expect(result.overtimeHours).toBe(20);
    expect(result.regularPay).toBe(600);
    expect(result.overtimePay).toBe(450);
    expect(result.totalPay).toBe(1050);
  });

  it('rounds to 2 decimal places', () => {
    const result = calculateWeeklyPay(40.333, 10);
    expect(result.overtimeHours).toBeCloseTo(0.333, 3);
    expect(result.overtimePay).toBe(4.99);
    expect(result.totalPay).toBe(404.99);
  });
});
