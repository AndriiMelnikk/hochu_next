import { useMutation, useQueryClient } from '@tanstack/react-query';
import { proposalService } from '../services/proposalService';
import type { ICreateProposalRequest } from '../types/requests/CreateProposal';
import { ProposalRejectionReason } from '../types/Proposal';
import { getProposalRejectionReasonFromError } from '../utils/rejectionReason';
import { proposalKeys } from './queryKeys';
import { requestKeys } from '@entities/request/@x/proposal';

export const useCreateProposal = (requestId: string | number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: Omit<ICreateProposalRequest, 'requestId'>) => {
      const data = await proposalService.create(requestId, payload);
      // We might need a separate response schema if it returns IProposalWithSeller
      // reusing proposalSchema might fail if backend returns extra fields or different structure
      // For now assume it returns valid proposal data
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: proposalKeys.lists(requestId) });
      void queryClient.invalidateQueries({ queryKey: requestKeys.detail(requestId) });
    },
    onError: (error) => {
      const reason = getProposalRejectionReasonFromError(error);
      if (reason === ProposalRejectionReason.NO_CONTACTS) {
        queryClient.setQueryData(proposalKeys.canPropose(requestId), {
          canPropose: false,
          reason,
        });
      }
    },
  });
};
