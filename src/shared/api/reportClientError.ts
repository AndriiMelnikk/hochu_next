import { apiBaseUrl, LS_KEYS } from '@shared/config/envVars';

export type ClientErrorKind = 'error' | 'unhandledrejection' | 'react';

/** Шум, який не допоможе виправити баг: розширення браузера, ResizeObserver, чужі скрипти без деталей. */
const IGNORED = [
  /ResizeObserver loop/i,
  /^Script error\.?$/i,
  /chrome-extension:|moz-extension:|safari-extension:/i,
  /AbortError|The user aborted a request|signal is aborted/i,
];

const MAX_PER_PAGE_LOAD = 10;
const sent = new Set<string>();

/**
 * Надсилає помилку JavaScript у журнал бекенду (адмінка → Логи → Помилки → Браузер).
 * Однакова помилка йде один раз за завантаження сторінки, усього не більше десяти.
 */
export function reportClientError(input: {
  message: string;
  name?: string;
  stack?: string;
  kind: ClientErrorKind;
  digest?: string;
}) {
  if (typeof window === 'undefined') return;
  const message = (input.message || input.name || 'Unknown error').slice(0, 1000);
  const text = `${message}\n${input.stack ?? ''}`;
  if (IGNORED.some((re) => re.test(text))) return;

  const key = `${message}|${input.stack?.split('\n')[1] ?? ''}`;
  if (sent.has(key) || sent.size >= MAX_PER_PAGE_LOAD) return;
  sent.add(key);

  const token = localStorage.getItem(LS_KEYS.ACCESS_TOKEN);
  void fetch(`${apiBaseUrl}/api/logs/client-error`, {
    method: 'POST',
    keepalive: true,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      message,
      ...(input.name ? { name: input.name.slice(0, 100) } : {}),
      ...(input.stack ? { stack: input.stack.slice(0, 8000) } : {}),
      page: `${window.location.pathname}${window.location.search}`.slice(0, 300),
      kind: input.kind,
      ...(input.digest ? { digest: input.digest.slice(0, 100) } : {}),
    }),
  }).catch(() => {
    // Журнал помилок не повинен сам створювати помилки
  });
}

export function errorDetails(reason: unknown): { message: string; name?: string; stack?: string } {
  if (reason instanceof Error)
    return { message: reason.message, name: reason.name, stack: reason.stack };
  if (typeof reason === 'string') return { message: reason };
  try {
    return { message: JSON.stringify(reason) };
  } catch {
    return { message: String(reason) };
  }
}
