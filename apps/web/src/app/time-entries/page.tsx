'use client';

import { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEmployees } from '@/hooks/use-employees';
import { useTimeEntries, useCreateTimeEntry, useDeleteTimeEntry } from '@/hooks/use-time-entries';
import { createTimeEntrySchema } from '@mini-timesheets/shared';
import Link from 'next/link';

function TimeEntriesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const employeeId = searchParams.get('employeeId') ? Number(searchParams.get('employeeId')) : null;

  const { data: employees } = useEmployees(true);
  const { data: entries, isLoading } = useTimeEntries(employeeId);
  const createEntry = useCreateTimeEntry();
  const deleteEntry = useDeleteTimeEntry();

  const [date, setDate] = useState('');
  const [hours, setHours] = useState('');
  const [error, setError] = useState<string | null>(null);

  const selectedEmployee = employees?.find((e) => e.id === employeeId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    setError(null);

    const result = createTimeEntrySchema.safeParse({
      employeeId,
      date,
      hours: parseFloat(hours),
    });

    if (!result.success) {
      setError(result.error.issues.map((i: { message: string }) => i.message).join(', '));
      return;
    }

    try {
      await createEntry.mutateAsync(result.data);
      setDate('');
      setHours('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error creating time entry');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Time entries</h1>
        <Link href="/employees" className="text-sm text-blue-600 hover:underline">
          &larr; Back to employees
        </Link>
      </div>

      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-1">Employee:</label>
        <select
          value={employeeId ?? ''}
          onChange={(e) => {
            const val = e.target.value;
            router.push(val ? `/time-entries?employeeId=${val}` : '/time-entries');
          }}
          className="border rounded px-3 py-2 text-sm w-full max-w-xs"
        >
          <option value="">Select an employee</option>
          {employees?.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.firstName} {emp.lastName} {emp.status === 'inactive' ? '(inactive)' : ''}
            </option>
          ))}
        </select>
      </div>

      {employeeId && selectedEmployee && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg border p-4 mb-6">
          <h2 className="font-semibold mb-3">Log time for {selectedEmployee.firstName} {selectedEmployee.lastName}</h2>
          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Date</label>
              <input
                type="date"
                value={date}
                max={todayStr}
                onChange={(e) => setDate(e.target.value)}
                className="border rounded px-3 py-2 text-sm w-full"
                required
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Hours</label>
              <input
                type="number"
                step="0.25"
                min="0.25"
                max="24"
                placeholder="0.00"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="border rounded px-3 py-2 text-sm w-full"
                required
              />
            </div>
            <button
              type="submit"
              disabled={createEntry.isPending}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
            >
              {createEntry.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}

      {isLoading && <p className="text-gray-500">Loading entries...</p>}

      {entries && entries.length > 0 && (
        <div className="space-y-2">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between bg-white rounded-lg border p-4">
              <div>
                <span className="font-medium">
                  {new Date(entry.date + 'T12:00:00').toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <span className="ml-3 text-gray-700">{entry.hours}h</span>
              </div>
              <button
                onClick={() => deleteEntry.mutate({ id: entry.id, employeeId: entry.employeeId })}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {entries?.length === 0 && employeeId && (
        <p className="text-gray-500 text-center py-8">No time entries for this employee.</p>
      )}
    </div>
  );
}

export default function TimeEntriesPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto p-6"><p className="text-gray-500">Loading...</p></div>}>
      <TimeEntriesContent />
    </Suspense>
  );
}
