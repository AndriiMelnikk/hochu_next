import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { proposalService } from '../services/proposalService';
import type { IUpdateProposalRequest } from '../types/requests/UpdateProposal';
import { proposalKeys } from './queryKeys';

export const useUpdateProposal = (
  requestId: string,
  proposalId: string,
  options?: MutationUiOptions,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (payload: IUpdateProposalRequest) => proposalService.update(proposalId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: proposalKeys.lists(requestId) });
      void queryClient.invalidateQueries({ queryKey: proposalKeys.detail(proposalId) });
    },
  });
};
