import { useLingui } from '@lingui/react';
import type { IpFlag, LogRange, SecurityEventType } from '@/entities/admin';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export const NUMBER_LOCALE = { uk: 'uk-UA', en: 'en-GB' } as const;

export function useLogsT() {
  const { i18n } = useLingui();
  const locale = (i18n.locale === 'en' ? 'en' : 'uk') as 'uk' | 'en';
  return {
    t: (id: string, values?: Record<string, string | number>) => i18n._(id, values),
    locale,
    num: (value: number) => value.toLocaleString(NUMBER_LOCALE[locale]),
  };
}

export function formatTime(value: string | null | undefined, locale: 'uk' | 'en', withDate = true) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(NUMBER_LOCALE[locale], {
    ...(withDate ? { day: 'numeric', month: 'short' } : {}),
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export function formatAgo(value: string | null | undefined, locale: 'uk' | 'en') {
  if (!value) return '—';
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(NUMBER_LOCALE[locale], { numeric: 'auto' });
  const abs = Math.abs(seconds);
  if (abs < 60) return rtf.format(seconds, 'second');
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour');
  return rtf.format(Math.round(seconds / 86400), 'day');
}

export function formatMs(ms: number) {
  if (ms < 1) return '<1 ms';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)} s`;
}

export const isServerIp = (ip: string) => ip === '::1' || ip.startsWith('127.');

/** Періоди, доступні у вкладці (запити зберігаються 14 днів, помилки 30, події безпеки 90). */
export const RANGES = {
  requests: ['1h', '24h', '7d', '14d'] as LogRange[],
  errors: ['1h', '24h', '7d', '14d', '30d'] as LogRange[],
  security: ['24h', '7d', '14d', '30d', '90d'] as LogRange[],
};

export function statusTone(status: number): Tone {
  if (status >= 500) return 'danger';
  if (status === 429 || status === 401 || status === 403) return 'warning';
  if (status >= 400) return 'neutral';
  if (status >= 300) return 'info';
  return 'success';
}

export const SUSPICIOUS_FLAGS: IpFlag[] = [
  'heavy',
  'scanner',
  'rate_limited',
  'brute_force',
  'many_accounts',
];

export const SECURITY_TONE: Record<SecurityEventType, Tone> = {
  login_failed: 'warning',
  login_success: 'success',
  google_login_failed: 'warning',
  account_created: 'info',
  password_reset_requested: 'neutral',
  password_reset: 'info',
  password_reset_failed: 'warning',
  admin_login: 'info',
  admin_login_failed: 'danger',
  admin_forbidden: 'danger',
  rate_limited: 'warning',
  invalid_token: 'danger',
  webhook_rejected: 'danger',
};

export const actorHref = (params: { ip?: string; accountId?: string }) =>
  `/admin/logs/actor?${new URLSearchParams(params as Record<string, string>).toString()}`;
