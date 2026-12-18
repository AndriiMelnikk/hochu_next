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
