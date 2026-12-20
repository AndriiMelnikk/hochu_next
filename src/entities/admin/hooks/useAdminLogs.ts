'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminLogsService } from '../services/adminLogsService';
import type {
  IErrorGroupFilters,
  IRequestLogFilters,
  ISecurityFilters,
  LogRange,
} from '../types/logs';

const common = { placeholderData: keepPreviousData, retry: 1, staleTime: 15_000 } as const;

/** Огляд журналу: оновлюється кожні 30 с, поки сторінка відкрита. */
export function useLogsOverview(range: LogRange) {
  return useQuery({
    queryKey: ['admin', 'logs', 'overview', range],
    queryFn: () => adminLogsService.overview(range),
    refetchInterval: 30_000,
    ...common,
  });
}

export function useRequestLogs(filters: IRequestLogFilters) {
  return useQuery({
    queryKey: ['admin', 'logs', 'requests', filters],
    queryFn: () => adminLogsService.requests(filters),
    ...common,
  });
}

export function useErrorGroups(filters: IErrorGroupFilters) {
  return useQuery({
    queryKey: ['admin', 'logs', 'errors', filters],
    queryFn: () => adminLogsService.errors(filters),
    ...common,
  });
}

export function useErrorOccurrences(fingerprint: string | null, page: number) {
  return useQuery({
    queryKey: ['admin', 'logs', 'error', fingerprint, page],
    queryFn: () => adminLogsService.errorOccurrences(fingerprint!, page),
    enabled: !!fingerprint,
    ...common,
  });
}

export function useSecurityEvents(filters: ISecurityFilters) {
  return useQuery({
    queryKey: ['admin', 'logs', 'security', filters],
    queryFn: () => adminLogsService.security(filters),
    ...common,
  });
}

export function useActorLogs(params: { ip?: string; accountId?: string; range: LogRange }) {
  return useQuery({
    queryKey: ['admin', 'logs', 'actor', params],
    queryFn: () => adminLogsService.actor(params),
    enabled: !!(params.ip || params.accountId),
    ...common,
  });
}
