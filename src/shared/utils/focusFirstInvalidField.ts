/**
 * Після невдалого сабміту показує першу помилку: прокручує до поля з `aria-invalid`
 * і ставить на нього фокус. RHF сам фокусує поле з ref, але кастомні контроли
 * (каскадний селект, місто) фокус не приймають — тоді помилка могла лишитись поза екраном.
 * Помилки показуються під полями (FormMessage), а не тостами.
 */
export function focusFirstInvalidField(root: ParentNode = document) {
  // Чекаємо кадр: aria-invalid з'являється після ре-рендеру з новими помилками.
  requestAnimationFrame(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.getAttribute('aria-invalid') === 'true') return;
    const field = root.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (!field) return;
    field.scrollIntoView({ behavior: 'smooth', block: 'center' });
    field.focus({ preventScroll: true });
  });
}
