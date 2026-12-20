import { useQuery } from '@tanstack/react-query';
import { proposalService } from '../services/proposalService';
import { proposalKeys } from './queryKeys';

export const useCanPropose = (requestId: string | undefined) => {
  return useQuery({
    queryKey: proposalKeys.canPropose(requestId),
    queryFn: () => proposalService.canPropose(requestId!),
    enabled: !!requestId,
  });
};
