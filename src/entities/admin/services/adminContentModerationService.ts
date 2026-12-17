import type {
  BlockDuration,
  IAdminProposal,
  IAdminProposalList,
  IAdminReportList,
  IAdminUserDetail,
  IAdminUserList,
  ProposalVisibilityFilter,
  ReportStatusFilter,
  ReportTargetType,
  UserFilter,
} from '../types/admin';
import { adminCall as call } from './adminHttp';

const qs = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value));
  }
  return search.toString();
};

const post = <T>(path: string, body?: unknown) =>
  call<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) });

export interface IPagedParams {
  q?: string;
  page: number;
  pageSize: number;
}

export const adminProposalsService = {
  list: (p: IPagedParams & { status: ProposalVisibilityFilter }) =>
    call<IAdminProposalList>(`/proposals?${qs({ ...p })}`),
  get: (id: string) => call<IAdminProposal>(`/proposals/${id}`),
  hide: (id: string, reason: string) =>
    post<{ success: boolean }>(`/proposals/${id}/hide`, { reason }),
  restore: (id: string) => post<{ success: boolean }>(`/proposals/${id}/restore`),
};

export const adminUsersService = {
  list: (p: IPagedParams & { filter: UserFilter }) =>
    call<IAdminUserList>(`/users?${qs({ ...p })}`),
  get: (id: string) => call<IAdminUserDetail>(`/users/${id}`),
  block: (id: string, input: { duration: BlockDuration; reason: string }) =>
    post<{ success: boolean; blockedUntil: string | null }>(`/users/${id}/block`, input),
  unblock: (id: string) => post<{ success: boolean }>(`/users/${id}/unblock`),
};

export const adminReportsService = {
  list: (p: IPagedParams & { status: ReportStatusFilter; targetType: ReportTargetType | 'all' }) =>
    call<IAdminReportList>(`/reports?${qs({ ...p })}`),
  resolve: (id: string, input: { status: 'resolved' | 'rejected'; note?: string }) =>
    post<{ success: boolean }>(`/reports/${id}/resolve`, input),
  reopen: (id: string) => post<{ success: boolean }>(`/reports/${id}/reopen`),
};
