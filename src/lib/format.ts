/** Спільні форматувальники: локаль → Intl, безпечні для порожніх значень. */

export const intlLocale = (locale: string) => (locale === 'uk' ? 'uk-UA' : 'en-US');

export function formatMoney(value: number | string | null | undefined, locale: string): string {
  const n = Number(value);
  if (value === null || value === undefined || value === '' || !Number.isFinite(n)) return '—';
  return new Intl.NumberFormat(intlLocale(locale), {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatDate(
  value: string | number | Date | null | undefined,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat(intlLocale(locale), { timeZone: 'UTC', ...options }).format(d);
}

/** «5 грудня 2026 р.» / «December 5, 2026» — для дат реєстрації, створення, статей */
export const LONG_DATE: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
};

/**
 * «сьогодні», «вчора», «3 дні тому» — для списків, де важлива свіжість; старше тижня — дата.
 * Рахує календарні дні в UTC, як formatDate, щоб сервер і клієнт дали однаковий текст.
 */
export function formatRelativeDate(
  value: string | number | Date | null | undefined,
  locale: string,
  now: Date = new Date(),
): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const day = (x: Date) => Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate());
  const days = Math.round((day(now) - day(d)) / 86_400_000);
  if (days < 0 || days > 6) return formatDate(d, locale);
  return new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: 'auto' }).format(-days, 'day');
}

export function formatDateTime(value: string | number | Date | null | undefined, locale: string) {
  return formatDate(value, locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: undefined,
  });
}

/** Ініціали з графем: перша літера першого й останнього слова; запасний варіант — «?». */
export function getInitials(name: string | null | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const seg =
    typeof Intl !== 'undefined' && 'Segmenter' in Intl
      ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      : null;
  const first = (w: string) =>
    seg ? (Array.from(seg.segment(w))[0]?.segment ?? '') : (Array.from(w)[0] ?? '');
  const picked = words.length === 1 ? [words[0]] : [words[0], words[words.length - 1]];
  return picked.map(first).join('').toUpperCase();
}

/** Склеює ім'я та прізвище, пропускаючи порожні частини. */
export function joinName(...parts: Array<string | null | undefined>): string {
  return parts
    .map((p) => (p ?? '').trim())
    .filter(Boolean)
    .join(' ');
}
