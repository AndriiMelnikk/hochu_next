import { useMutation, useQueryClient } from '@tanstack/react-query';
import { requestService } from '../services/requestService';
import { requestKeys } from './queryKeys';

export const useCancelRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (requestId: string) => requestService.cancel(requestId),
    onSuccess: (_, requestId) => {
      void queryClient.invalidateQueries({ queryKey: requestKeys.detail(requestId) });
    },
  });
};
