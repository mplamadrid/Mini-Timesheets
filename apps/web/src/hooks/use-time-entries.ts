'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { CreateTimeEntryInput, UpdateTimeEntryInput } from '@mini-timesheets/shared';

export function useTimeEntries(employeeId: number | null) {
  return useQuery({
    queryKey: ['time-entries', employeeId],
    queryFn: () => api.timeEntries.list(employeeId!),
    enabled: employeeId !== null,
  });
}

export function useCreateTimeEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTimeEntryInput) => api.timeEntries.create(data),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['time-entries', variables.employeeId] });
      qc.invalidateQueries({ queryKey: ['weekly-summary'] });
    },
  });
}

export function useUpdateTimeEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateTimeEntryInput }) =>
      api.timeEntries.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['time-entries'] });
      qc.invalidateQueries({ queryKey: ['weekly-summary'] });
    },
  });
}

export function useDeleteTimeEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, employeeId }: { id: number; employeeId: number }) =>
      api.timeEntries.delete(id),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['time-entries', variables.employeeId] });
      qc.invalidateQueries({ queryKey: ['weekly-summary'] });
    },
  });
}
