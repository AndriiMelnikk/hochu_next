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
