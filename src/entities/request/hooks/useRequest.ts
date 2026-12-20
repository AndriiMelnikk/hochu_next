import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { requestService } from '../services/requestService';
import { requestSchema } from '../schemas/requestSchema';
import { IRequest } from '../types/Request';
import { requestKeys } from './queryKeys';

export const useRequest = (
  id: string | number | undefined,
  options?: Omit<UseQueryOptions<IRequest>, 'queryKey' | 'queryFn'>,
) => {
  return useQuery<IRequest>({
    queryKey: requestKeys.detail(id),
    queryFn: async () => {
      if (!id) throw new Error('Request ID is required');
      const data = await requestService.getOne(id);
      return requestSchema.parse(data) as unknown as IRequest;
    },
    enabled: !!id,
    ...options,
  });
};
