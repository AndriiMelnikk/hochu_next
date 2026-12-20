import type { ICreateRequestRequest } from '@/entities/request';

/**
 * Назва запиту, введена на головній, переноситься у форму створення.
 * sessionStorage, а не query-параметр: незалогінений користувач спершу проходить вхід,
 * і повернення після нього зберігає лише шлях.
 */
const KEY = 'shukayu:create-draft-title';

export function saveCreateDraftTitle(title: string) {
  try {
    if (title) sessionStorage.setItem(KEY, title);
    else sessionStorage.removeItem(KEY);
  } catch {
    // приватний режим / вимкнене сховище — просто без підстановки
  }
}

/** Читає назву без видалення: StrictMode викликає ініціалізатори двічі. */
export function readCreateDraftTitle(): string {
  if (typeof window === 'undefined') return '';
  try {
    return sessionStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

export const clearCreateDraftTitle = () => saveCreateDraftTitle('');

/**
 * Чернетка всієї форми: гість заповнює запит, а публікує після входу чи реєстрації.
 * Фото (файли) зберігаються окремо — див. draftImages.ts.
 */
const FORM_KEY = 'shukayu:create-draft-form';

export function saveCreateDraft(values: Partial<ICreateRequestRequest>) {
  try {
    sessionStorage.setItem(FORM_KEY, JSON.stringify(values));
  } catch {
    // сховище недоступне — після входу форма буде порожньою
  }
}

export function readCreateDraft(): Partial<ICreateRequestRequest> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(FORM_KEY);
    return raw ? (JSON.parse(raw) as Partial<ICreateRequestRequest>) : null;
  } catch {
    return null;
  }
}

/** Прибирає і повну чернетку, і назву з головної. */
export function clearCreateDraft() {
  try {
    sessionStorage.removeItem(FORM_KEY);
  } catch {
    // ignore
  }
  clearCreateDraftTitle();
}
