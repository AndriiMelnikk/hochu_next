import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { requestService } from '../services/requestService';
import type { IUpdateRequestRequest } from '../types/requests/UpdateRequest';
import { requestKeys } from './queryKeys';

export interface UpdateRequestVariables {
  id: string;
  data: IUpdateRequestRequest;
}

export const useUpdateRequest = (options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: ({ id, data }: UpdateRequestVariables) => requestService.update(id, data),
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) });
      void queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
    },
  });
};
