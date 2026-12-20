import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { requestService } from '../services/requestService';
import type { IGetRequestsRequest } from '../types/requests/GetRequests';
import { getRequestsResponseSchema } from '../schemas/requestSchema';
import type { IGetRequestsResponse } from '../types/responses/GetRequests';
import { requestKeys } from './queryKeys';

interface UseRequestsOptions {
  /** Дані з сервера (SSR) для саме цих параметрів: без повторного запиту на клієнті. */
  initialData?: IGetRequestsResponse;
  enabled?: boolean;
}

/**
 * Список запитів. Під час переходу між сторінками/фільтрами лишає попередні дані
 * (`isPlaceholderData`), щоб список не зникав і не стрибав.
 */
export const useRequests = (
  searchParams: IGetRequestsRequest = {},
  options: UseRequestsOptions = {},
) => {
  return useQuery({
    queryKey: requestKeys.list(searchParams),
    queryFn: async () => {
      const data = await requestService.get(searchParams);
      return getRequestsResponseSchema.parse(data) as IGetRequestsResponse;
    },
    initialData: options.initialData,
    enabled: options.enabled,
    placeholderData: keepPreviousData,
  });
};

/** Запити, на які профіль подав пропозиції (кабінет продавця). */
export const useRequestsByProposals = (
  profileId: string,
  searchParams: Omit<IGetRequestsRequest, 'buyerId'> = {},
  options: Pick<UseRequestsOptions, 'enabled'> = {},
) => {
  return useQuery({
    queryKey: requestKeys.byProposals(profileId, searchParams),
    queryFn: async () => {
      const data = await requestService.getByProposals(profileId, searchParams);
      return getRequestsResponseSchema.parse(data) as IGetRequestsResponse;
    },
    enabled: options.enabled,
    placeholderData: keepPreviousData,
  });
};
