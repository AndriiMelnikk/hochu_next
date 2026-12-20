/** Ключі кешу блогу. Тільки через цю фабрику (див. requestKeys). */
export const blogKeys = {
  all: ['blog'] as const,
  list: () => [...blogKeys.all, 'list'] as const,
  detail: (id: string | number | undefined) => [...blogKeys.all, 'detail', String(id)] as const,
};
