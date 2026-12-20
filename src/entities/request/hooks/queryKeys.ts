import type { IGetRequestsRequest } from '../types/requests/GetRequests';

/**
 * Ключі кешу запитів. Тільки через цю фабрику: так інвалідація з будь-якого місця
 * гарантовано збігається з ключем запиту. Id завжди рядком: 5 і '5' — один запис.
 */
export const requestKeys = {
  all: ['requests'] as const,
  lists: () => [...requestKeys.all, 'list'] as const,
  list: (params: IGetRequestsRequest) => [...requestKeys.lists(), params] as const,
  /** Запити, на які профіль подав пропозиції (кабінет продавця). Під lists(): інвалідуються разом. */
  byProposals: (profileId: string, params: Omit<IGetRequestsRequest, 'buyerId'>) =>
    [...requestKeys.lists(), 'by-proposals', profileId, params] as const,
  detail: (id: string | number | undefined) => [...requestKeys.all, 'detail', String(id)] as const,
};

/** Ключі мутацій завантаження фото: за ними useMutationState показує, які файли зараз видаляються. */
export const uploadMutationKeys = {
  deleteFile: ['upload', 'delete-file'] as const,
};
