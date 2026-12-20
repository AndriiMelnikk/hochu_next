import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { requestService } from '../services/requestService';
import type { ICreateRequestRequest } from '../types/requests/CreateRequest';
import { requestKeys } from './queryKeys';

export const useCreateRequest = (options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    // Відповідь не проганяємо через requestSchema: запит уже створено, і падіння
    // схеми на зайвому/відсутньому полі не має перетворювати успіх на помилку.
    mutationFn: (payload: ICreateRequestRequest) => requestService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: requestKeys.lists() });
    },
  });
};
