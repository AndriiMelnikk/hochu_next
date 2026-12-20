import { useQuery } from '@tanstack/react-query';
import { proposalService } from '../services/proposalService';
import { getProposalsResponseSchema } from '../schemas/proposalSchema';
import type { IGetProposalsRequest } from '../types/requests/GetProposals';
import { proposalKeys } from './queryKeys';

export const useProposals = (
  requestId?: string | number,
  params?: IGetProposalsRequest,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: proposalKeys.list(requestId, params),
    queryFn: async () => {
      if (requestId === undefined) throw new Error('requestId is required');
      const data = await proposalService.getByRequestId(requestId, params ?? {});
      return getProposalsResponseSchema.parse(data);
    },
    enabled: !!requestId && (options?.enabled ?? true),
  });
};
