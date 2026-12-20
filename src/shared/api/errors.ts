/**
 * Єдине джерело тексту помилки для UI (тости, повідомлення у формах).
 *
 * Якщо бекенд повернув зрозуміле повідомлення (interceptor кладе його в `serverMessage`),
 * показуємо його. Інакше (мережа, 500, невідомий формат) показуємо локалізований `fallback`
 * від компонента: так користувач не бачить технічних рядків на кшталт
 * "Request failed with status code 400".
 *
 * Помилки адмін-API мають власні коди: для них є `getAdminErrorMessage` у features/admin.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'serverMessage' in error) {
    const message = (error as { serverMessage?: unknown }).serverMessage;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
}

/**
 * Розкладає помилки валідації бекенду по полях форми (react-hook-form `setError`).
 * Бекенд повертає `{ errors: { field: ['msg'] } }` або `{ field: ['msg'] }`.
 * Беруться лише поля з `fields`, решта ігнорується.
 *
 * Повертає текст першої помилки поля (щоб показати його й у тості: поле може бути
 * поза екраном) або `null`, якщо полів не знайшлося.
 *
 *   } catch (err) {
 *     const fieldMessage = applyServerFieldErrors(err, FIELDS, setError);
 *     toast.error(fieldMessage ?? getErrorMessage(err, t('request.create.error')));
 *   }
 */
export function applyServerFieldErrors<F extends string>(
  error: unknown,
  fields: readonly F[],
  setError: (field: F, error: { type: 'server'; message: string }) => void,
): string | null {
  const data = (error as { response?: { data?: unknown } } | null)?.response?.data;
  if (!data || typeof data !== 'object') return null;

  const source = (data as { errors?: unknown }).errors;
  const errors = (source && typeof source === 'object' ? source : data) as Record<string, unknown>;

  let first: string | null = null;
  for (const field of fields) {
    const raw = errors[field];
    const value = Array.isArray(raw) ? raw[0] : raw;
    const message =
      typeof value === 'string'
        ? value
        : value &&
            typeof value === 'object' &&
            typeof (value as { message?: unknown }).message === 'string'
          ? (value as { message: string }).message
          : null;
    if (!message) continue;
    setError(field, { type: 'server', message });
    first ??= message;
  }
  return first;
}
