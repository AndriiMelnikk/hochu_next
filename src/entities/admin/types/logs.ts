/** Типи розділу «Логи» (відповіді `GET /admin/logs/*`). */

export type LogRange = '1h' | '24h' | '7d' | '14d' | '30d' | '90d';
export type LogClientKind = 'web' | 'server' | 'bot' | 'tool';
export type LogErrorSource = 'http' | 'app' | 'client';
export type IpFlag =
  | 'server'
  | 'heavy'
  | 'scanner'
  | 'rate_limited'
  | 'brute_force'
  | 'many_accounts'
  | 'bot'
  | 'tool';

export const SECURITY_EVENT_TYPES = [
  'login_failed',
  'login_success',
  'google_login_failed',
  'account_created',
  'password_reset_requested',
  'password_reset',
  'password_reset_failed',
  'admin_login',
  'admin_login_failed',
  'admin_forbidden',
  'rate_limited',
  'invalid_token',
  'webhook_rejected',
] as const;
export type SecurityEventType = (typeof SECURITY_EVENT_TYPES)[number];

export interface ILogSeriesPoint {
  ts: string;
  requests: number;
  errors: number;
  warnings: number;
}

export interface ILogRouteStat {
  method: string;
  route: string;
  count: number;
  avgMs: number;
  maxMs: number;
  errors4xx: number;
  errors5xx: number;
}

export interface ILogIpStat {
  ip: string;
  requests: number;
  errors4xx: number;
  errors5xx: number;
  rateLimited: number;
  failedLogins: number;
  accountsCount: number;
  accounts: { id: string; email: string | null }[];
  firstSeen: string;
  lastSeen: string;
  browser: string | null;
  os: string | null;
  flags: IpFlag[];
}

export interface ILogAccountStat {
  accountId: string;
  email: string | null;
  requests: number;
  errors4xx: number;
  errors5xx: number;
  ipsCount: number;
  lastSeen: string;
}

export interface IErrorGroup {
  fingerprint: string;
  count: number;
  firstSeen: string;
  lastSeen: string;
  message: string;
  name: string | null;
  source: LogErrorSource;
  level: 'error' | 'warn';
  context: string | null;
  status: number | null;
  code: string | null;
  method: string | null;
  route: string | null;
  stack: string | null;
  pages: string[];
  accountsCount: number;
  ipsCount: number;
  spark: number[];
}

export interface ILogsOverview {
  range: LogRange;
  from: string;
  retentionDays: { requests: number; errors: number; security: number };
  totals: {
    requests: number;
    errors5xx: number;
    errors4xx: number;
    rateLimited: number;
    avgMs: number;
    p95Ms: number;
    uniqueIps: number;
    uniqueAccounts: number;
    failedLogins: number;
    appErrors: number;
  };
  series: ILogSeriesPoint[];
  topIps: ILogIpStat[];
  topAccounts: ILogAccountStat[];
  topRoutes: ILogRouteStat[];
  slowRoutes: ILogRouteStat[];
  failingRoutes: ILogRouteStat[];
  statuses: { status: number; count: number }[];
  kinds: Partial<Record<LogClientKind, number>>;
  errorPages: { page: string; errors: number; errors5xx: number }[];
  security: Partial<Record<SecurityEventType, number>>;
  topErrors: IErrorGroup[];
}

export interface IRequestLog {
  id: string;
  ts: string;
  requestId: string;
  method: string;
  route: string;
  path: string;
  status: number;
  durationMs: number;
  ip: string;
  kind: LogClientKind;
  accountId: string | null;
  email?: string | null;
  admin?: string;
  page?: string;
  ua?: string;
  browser?: string;
  os?: string;
  device?: string;
  errorCode?: string;
  errorMessage?: string;
  fingerprint?: string;
}

export interface ILogPage<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IErrorOccurrence {
  id: string;
  ts: string;
  source: LogErrorSource;
  level: 'error' | 'warn';
  fingerprint: string;
  message: string;
  name?: string;
  stack?: string;
  context?: string;
  code?: string;
  status?: number;
  method?: string;
  route?: string;
  path?: string;
  page?: string;
  ip?: string;
  accountId: string | null;
  email: string | null;
  admin?: string;
  ua?: string;
  browser?: string;
  os?: string;
  requestId?: string;
}

export interface IErrorGroupList {
  range: LogRange;
  bySource: Partial<Record<LogErrorSource, number>>;
  groups: IErrorGroup[];
}

export interface ISecurityEvent {
  id: string;
  ts: string;
  type: SecurityEventType;
  ip: string;
  accountId: string | null;
  accountEmail?: string | null;
  email?: string;
  admin?: string;
  method?: string;
  route?: string;
  status?: number;
  reason?: string;
  ua?: string;
  requestId?: string;
}

export interface ISecurityEventList extends ILogPage<ISecurityEvent> {
  byType: Partial<Record<SecurityEventType, number>>;
}

export interface IActorLogs {
  range: LogRange;
  ip: string | null;
  accountId: string | null;
  account: {
    email: string;
    createdAt: string | null;
    locale: string | null;
    telegram: string | null;
    profiles: { id: string; name: string; type: string; blocked: boolean }[];
  } | null;
  totals: {
    requests: number;
    errors4xx: number;
    errors5xx: number;
    rateLimited: number;
    avgMs: number;
    firstSeen: string | null;
    lastSeen: string | null;
    failedLogins: number;
  };
  flags: IpFlag[];
  series: ILogSeriesPoint[];
  routes: { method: string; route: string; count: number; errors: number; avgMs: number }[];
  statuses: { status: number; count: number }[];
  agents: {
    ua: string | null;
    count: number;
    browser: string | null;
    os: string | null;
    device: string | null;
    kind: LogClientKind;
    lastSeen: string;
  }[];
  related: {
    accountId?: string;
    email?: string | null;
    ip?: string;
    count: number;
    lastSeen: string;
  }[];
  pages: { page: string; count: number }[];
  recent: IRequestLog[];
  security: ISecurityEvent[];
  errors: {
    fingerprint: string;
    count: number;
    lastSeen: string;
    message: string;
    source: LogErrorSource;
    route: string | null;
    page: string | null;
  }[];
}

export interface IRequestLogFilters {
  range: LogRange;
  page: number;
  status?: string;
  method?: string;
  kind?: LogClientKind;
  ip?: string;
  accountId?: string;
  q?: string;
  minMs?: number;
}

export interface IErrorGroupFilters {
  range: LogRange;
  source?: LogErrorSource;
  level?: 'error' | 'warn';
  q?: string;
}

export interface ISecurityFilters {
  range: LogRange;
  page: number;
  type?: SecurityEventType;
  ip?: string;
  q?: string;
}
