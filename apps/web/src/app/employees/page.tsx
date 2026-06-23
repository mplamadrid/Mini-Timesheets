'use client';

import { useState } from 'react';
import { useEmployees, useCreateEmployee, useUpdateEmployee, useDeactivateEmployee, useReactivateEmployee } from '@/hooks/use-employees';
import { createEmployeeSchema, updateEmployeeSchema } from '@mini-timesheets/shared';
import type { Employee } from '@mini-timesheets/shared';
import Link from 'next/link';

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split('T')[0];
}

export default function EmployeesPage() {
  const [showInactive, setShowInactive] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data: employees, isLoading, error } = useEmployees(showInactive);
  const createEmp = useCreateEmployee();
  const updateEmp = useUpdateEmployee();
  const deactivateEmp = useDeactivateEmployee();
  const reactivateEmp = useReactivateEmployee();

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Employees</h1>
        <div className="flex gap-3">
          <Link
            href={`/weekly-summary?weekStart=${getWeekStart(new Date())}`}
            className="text-sm text-blue-600 hover:underline self-center"
          >
            Weekly summary &rarr;
          </Link>
          <button
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            + Add employee
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-600 mb-4 cursor-pointer">
        <input
          type="checkbox"
          checked={showInactive}
          onChange={(e) => setShowInactive(e.target.checked)}
          className="rounded"
        />
        Show inactive
      </label>

      {isLoading && <p className="text-gray-500">Loading employees...</p>}
      {error && <p className="text-red-500">Error loading employees</p>}

      {showForm && (
        <EmployeeForm
          employee={editing}
          onSave={async (data) => {
            if (editing) {
              await updateEmp.mutateAsync({ id: editing.id, data });
            } else {
              await createEmp.mutateAsync(data);
            }
            setShowForm(false);
            setEditing(null);
          }}
          onCancel={() => { setShowForm(false); setEditing(null); }}
          saving={createEmp.isPending || updateEmp.isPending}
        />
      )}

      <div className="space-y-2">
        {employees?.map((emp) => (
          <div key={emp.id} className="flex items-center justify-between bg-white rounded-lg border p-4">
            <div>
              <span className="font-medium">{emp.firstName} {emp.lastName}</span>
              <span className="text-gray-500 ml-3">${emp.hourlyRate.toFixed(2)}/h</span>
              <span className={`ml-3 text-xs font-medium px-2 py-0.5 rounded ${emp.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {emp.status === 'active' ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/time-entries?employeeId=${emp.id}`}
                className="text-sm text-blue-600 hover:underline"
              >
                Time entries
              </Link>
              <button
                onClick={() => { setEditing(emp); setShowForm(true); }}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Edit
              </button>
              {emp.status === 'active' ? (
                <button
                  onClick={() => deactivateEmp.mutate(emp.id)}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Deactivate
                </button>
              ) : (
                <button
                  onClick={() => reactivateEmp.mutate(emp.id)}
                  className="text-sm text-green-600 hover:text-green-800"
                >
                  Reactivate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {employees?.length === 0 && (
        <p className="text-gray-500 text-center py-8">No employees found.</p>
      )}
    </div>
  );
}

function EmployeeForm({
  employee,
  onSave,
  onCancel,
  saving,
}: {
  employee: Employee | null;
  onSave: (data: { firstName: string; lastName: string; hourlyRate: number }) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [firstName, setFirstName] = useState(employee?.firstName ?? '');
  const [lastName, setLastName] = useState(employee?.lastName ?? '');
  const [hourlyRate, setHourlyRate] = useState(employee?.hourlyRate?.toString() ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = createEmployeeSchema.safeParse({
      firstName,
      lastName,
      hourlyRate: parseFloat(hourlyRate),
    });

    if (!result.success) {
      setError(result.error.issues.map((i: { message: string }) => i.message).join(', '));
      return;
    }

    onSave(result.data);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border p-4 mb-4 space-y-3">
      <h2 className="font-semibold">{employee ? 'Edit employee' : 'New employee'}</h2>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <input
          placeholder="First name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Last name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
      </div>
      <input
        type="number"
        step="0.01"
        placeholder="Hourly rate"
        value={hourlyRate}
        onChange={(e) => setHourlyRate(e.target.value)}
        className="border rounded px-3 py-2 text-sm w-full"
      />
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="text-sm px-3 py-1.5 border rounded hover:bg-gray-50">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50">
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}
