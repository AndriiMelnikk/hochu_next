import type {
  IActorLogs,
  IErrorGroupFilters,
  IErrorGroupList,
  IErrorOccurrence,
  ILogPage,
  ILogsOverview,
  IRequestLog,
  IRequestLogFilters,
  ISecurityEventList,
  ISecurityFilters,
  LogRange,
} from '../types/logs';
import { adminCall as call } from './adminHttp';

const qs = (params: object) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const s = search.toString();
  return s ? `?${s}` : '';
};

export const adminLogsService = {
  overview: (range: LogRange) => call<ILogsOverview>(`/logs/overview${qs({ range })}`),
  requests: (filters: IRequestLogFilters) =>
    call<ILogPage<IRequestLog>>(`/logs/requests${qs({ ...filters, limit: 50 })}`),
  errors: (filters: IErrorGroupFilters) => call<IErrorGroupList>(`/logs/errors${qs(filters)}`),
  errorOccurrences: (fingerprint: string, page: number) =>
    call<ILogPage<IErrorOccurrence>>(
      `/logs/errors/${encodeURIComponent(fingerprint)}${qs({ page, limit: 20 })}`,
    ),
  security: (filters: ISecurityFilters) =>
    call<ISecurityEventList>(`/logs/security${qs({ ...filters, limit: 50 })}`),
  actor: (params: { ip?: string; accountId?: string; range: LogRange }) =>
    call<IActorLogs>(`/logs/actor${qs(params)}`),
};
