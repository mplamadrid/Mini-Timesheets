'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ApprovalInput } from '@mini-timesheets/shared';

export function useWeeklySummary(weekStart: string | null) {
  return useQuery({
    queryKey: ['weekly-summary', weekStart],
    queryFn: () => api.weeklySummary.get(weekStart!),
    enabled: weekStart !== null,
  });
}

export function useApproveWeek() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ApprovalInput) => api.weeklySummary.approve(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['weekly-summary'] });
      qc.invalidateQueries({ queryKey: ['time-entries'] });
    },
  });
}
