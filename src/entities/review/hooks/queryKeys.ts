import type { IGetReviewsRequest } from '../types';

/** Ключі кешу відгуків. Тільки через цю фабрику (див. requestKeys). */
export const reviewKeys = {
  all: ['reviews'] as const,
  list: (params: IGetReviewsRequest) => [...reviewKeys.all, 'list', params] as const,
  stats: (targetProfileId: string) => [...reviewKeys.all, 'stats', targetProfileId] as const,
};
