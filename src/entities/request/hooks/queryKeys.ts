import type { IGetRequestsRequest } from '../types/requests/GetRequests';

/**
 * Ключі кешу запитів. Тільки через цю фабрику: так інвалідація з будь-якого місця
 * гарантовано збігається з ключем запиту. Id завжди рядком: 5 і '5' — один запис.
 */
export const requestKeys = {
  all: ['requests'] as const,
  lists: () => [...requestKeys.all, 'list'] as const,
  list: (params: IGetRequestsRequest) => [...requestKeys.lists(), params] as const,
  detail: (id: string | number | undefined) => [...requestKeys.all, 'detail', String(id)] as const,
};
