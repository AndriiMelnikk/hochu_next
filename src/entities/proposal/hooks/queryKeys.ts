import type { IGetProposalsRequest } from '../types/requests/GetProposals';

/** Ключі кешу пропозицій. Тільки через цю фабрику (див. requestKeys). */
export const proposalKeys = {
  all: ['proposals'] as const,
  /** Усі сторінки й фільтри пропозицій одного запиту: для інвалідації. */
  lists: (requestId: string | number | undefined) =>
    [...proposalKeys.all, 'list', String(requestId)] as const,
  list: (requestId: string | number | undefined, params: IGetProposalsRequest = {}) =>
    [...proposalKeys.lists(requestId), params.status, params.page, params.pageSize] as const,
  detail: (id: string | number | undefined) => [...proposalKeys.all, 'detail', String(id)] as const,
  canPropose: (requestId: string | number | undefined) =>
    [...proposalKeys.all, 'canPropose', String(requestId)] as const,
};
