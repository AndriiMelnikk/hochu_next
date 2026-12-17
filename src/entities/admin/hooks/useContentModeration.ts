'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  adminProposalsService,
  adminReportsService,
  adminUsersService,
} from '../services/adminContentModerationService';

const PROPOSALS = ['admin', 'proposals'] as const;
const USERS = ['admin', 'users'] as const;
const REPORTS = ['admin', 'reports'] as const;

export function useAdminProposals(params: Parameters<typeof adminProposalsService.list>[0]) {
  return useQuery({
    queryKey: [...PROPOSALS, 'list', params],
    queryFn: () => adminProposalsService.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminProposal(id: string | null) {
  return useQuery({
    queryKey: [...PROPOSALS, 'item', id],
    queryFn: () => adminProposalsService.get(id as string),
    enabled: Boolean(id),
  });
}

/** Приховування й відновлення; скарги теж оновлюються, бо показують стан пропозиції. */
export function useProposalModeration() {
  const qc = useQueryClient();
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: PROPOSALS });
    void qc.invalidateQueries({ queryKey: REPORTS });
  };
  return {
    hide: useMutation({
      mutationFn: (v: { id: string; reason: string }) => adminProposalsService.hide(v.id, v.reason),
      onSuccess: refresh,
    }),
    restore: useMutation({ mutationFn: adminProposalsService.restore, onSuccess: refresh }),
  };
}

export function useAdminUsers(params: Parameters<typeof adminUsersService.list>[0]) {
  return useQuery({
    queryKey: [...USERS, 'list', params],
    queryFn: () => adminUsersService.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUser(id: string | null) {
  return useQuery({
    queryKey: [...USERS, 'item', id],
    queryFn: () => adminUsersService.get(id as string),
    enabled: Boolean(id),
  });
}

export function useUserBlocking() {
  const qc = useQueryClient();
  const refresh = () => void qc.invalidateQueries({ queryKey: USERS });
  return {
    block: useMutation({
      mutationFn: (v: { id: string } & Parameters<typeof adminUsersService.block>[1]) =>
        adminUsersService.block(v.id, { duration: v.duration, reason: v.reason }),
      onSuccess: refresh,
    }),
    unblock: useMutation({ mutationFn: adminUsersService.unblock, onSuccess: refresh }),
  };
}

export function useAdminReports(params: Parameters<typeof adminReportsService.list>[0]) {
  return useQuery({
    queryKey: [...REPORTS, 'list', params],
    queryFn: () => adminReportsService.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useReportResolution() {
  const qc = useQueryClient();
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: REPORTS });
    void qc.invalidateQueries({ queryKey: USERS });
    void qc.invalidateQueries({ queryKey: PROPOSALS });
  };
  return {
    resolve: useMutation({
      mutationFn: (v: { id: string; status: 'resolved' | 'rejected'; note?: string }) =>
        adminReportsService.resolve(v.id, { status: v.status, note: v.note }),
      onSuccess: refresh,
    }),
    reopen: useMutation({ mutationFn: adminReportsService.reopen, onSuccess: refresh }),
  };
}
