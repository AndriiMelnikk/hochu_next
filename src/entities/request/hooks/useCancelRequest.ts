import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { requestService } from '../services/requestService';
import { requestKeys } from './queryKeys';

export const useCancelRequest = (options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (requestId: string) => requestService.cancel(requestId),
    onSuccess: (_, requestId) => {
      void queryClient.invalidateQueries({ queryKey: requestKeys.detail(requestId) });
      void queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
    },
  });
};
