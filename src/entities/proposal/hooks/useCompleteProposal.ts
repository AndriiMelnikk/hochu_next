import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { proposalService } from '../services/proposalService';
import { proposalKeys } from './queryKeys';
import { requestKeys } from '@entities/request/@x/proposal';

export const useCompleteProposal = (requestId: string, options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (proposalId: string) => proposalService.complete(proposalId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: proposalKeys.lists(requestId) });
      void queryClient.invalidateQueries({ queryKey: requestKeys.detail(requestId) });
    },
  });
};
