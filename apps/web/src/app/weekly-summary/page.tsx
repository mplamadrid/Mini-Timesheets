'use client';

import { useState, useMemo } from 'react';
import { useWeeklySummary, useApproveWeek } from '@/hooks/use-weekly-summary';
import Link from 'next/link';

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split('T')[0];
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getWeekEnd(weekStart: string): string {
  const d = new Date(weekStart + 'T12:00:00');
  d.setDate(d.getDate() + 6);
  return d.toISOString().split('T')[0];
}

export default function WeeklySummaryPage() {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [weekStart, setWeekStart] = useState(() => getWeekStart(today));

  const { data: summaries, isLoading } = useWeeklySummary(weekStart);
  const approve = useApproveWeek();

  const goPrevWeek = () => {
    const d = new Date(weekStart + 'T12:00:00');
    d.setDate(d.getDate() - 7);
    setWeekStart(getWeekStart(d));
  };

  const goNextWeek = () => {
    const d = new Date(weekStart + 'T12:00:00');
    d.setDate(d.getDate() + 7);
    setWeekStart(getWeekStart(d));
  };

  const goCurrentWeek = () => {
    setWeekStart(getWeekStart(today));
  };

  const weekEnd = getWeekEnd(weekStart);
  const weekLabel = `${formatDate(weekStart)} – ${formatDate(weekEnd)}`;

  const isCurrentWeek = getWeekStart(today) === weekStart;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Weekly summary</h1>
        <Link href="/employees" className="text-sm text-blue-600 hover:underline">
          &larr; Employees
        </Link>
      </div>

      <div className="flex items-center justify-between mb-6 bg-white rounded-lg border p-3">
        <button onClick={goPrevWeek} className="text-lg px-2 hover:text-blue-600">&larr;</button>
        <div className="flex items-center gap-3">
          <span className="font-semibold">Week of {weekLabel}</span>
          <span className="text-xs text-gray-500">(week {getISOWeek(weekStart)})</span>
          {!isCurrentWeek && (
            <button
              onClick={goCurrentWeek}
              className="text-xs text-blue-600 hover:underline"
            >
              Today
            </button>
          )}
        </div>
        <button onClick={goNextWeek} className="text-lg px-2 hover:text-blue-600">&rarr;</button>
      </div>

      {isLoading && <p className="text-gray-500">Loading...</p>}

      {summaries && summaries.length === 0 && (
        <p className="text-gray-500 text-center py-8">No data for this week.</p>
      )}

      {summaries && summaries.length > 0 && (
        <div className="space-y-4">
          {summaries.map((s) => {
            const statusColors: Record<string, string> = {
              pending: 'bg-yellow-100 text-yellow-800',
              approved: 'bg-green-100 text-green-800',
              rejected: 'bg-red-100 text-red-800',
            };
            const statusLabels: Record<string, string> = {
              pending: '⏳ Pending',
              approved: '✅ Approved',
              rejected: '❌ Rejected',
            };

            return (
              <div key={s.employee.id} className="bg-white rounded-lg border p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-lg">
                    {s.employee.firstName} {s.employee.lastName}
                  </span>
                  <span className={`text-xs font-medium px-2 py-1 rounded ${statusColors[s.status] || 'bg-gray-100'}`}>
                    {statusLabels[s.status] || s.status}
                  </span>
                </div>

                <div className="text-sm text-gray-600 mb-3">
                  <span>Regular {s.regularHours}h</span>
                  <span className="mx-2">&middot;</span>
                  <span>Overtime {s.overtimeHours}h</span>
                </div>

                <div className="text-sm mb-3">
                  <span>Pay: </span>
                  <span className="font-medium">
                    ${s.regularPay.toFixed(2)} + ${s.overtimePay.toFixed(2)} = ${s.totalPay.toFixed(2)}
                  </span>
                </div>

                {s.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => approve.mutate({ employeeId: s.employee.id, weekStart, status: 'approved' })}
                      disabled={approve.isPending}
                      className="text-sm px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => approve.mutate({ employeeId: s.employee.id, weekStart, status: 'rejected' })}
                      disabled={approve.isPending}
                      className="text-sm px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}

                {s.status === 'approved' && (
                  <p className="text-xs text-gray-400 italic">Locked</p>
                )}

                {s.status === 'rejected' && (
                  <p className="text-xs text-gray-400 italic">Rejected</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function getISOWeek(dateStr: string): number {
  const d = new Date(dateStr + 'T12:00:00');
  const startOfYear = new Date(d.getFullYear(), 0, 1);
  const diff = d.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return Math.ceil((dayOfYear + startOfYear.getDay() + 1) / 7);
}
