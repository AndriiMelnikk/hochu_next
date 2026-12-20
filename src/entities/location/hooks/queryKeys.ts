/** Ключі кешу локацій. Тільки через цю фабрику (див. requestKeys). */
export const locationKeys = {
  all: ['locations'] as const,
  cities: (query: string, limit: number) => [...locationKeys.all, 'cities', query, limit] as const,
};
