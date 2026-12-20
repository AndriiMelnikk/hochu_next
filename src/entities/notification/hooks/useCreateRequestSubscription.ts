import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { requestSubscriptionService } from '../services/requestSubscriptionService';
import type { ICreateRequestSubscriptionRequest } from '../types/RequestSubscription';
import { notificationKeys } from './queryKeys';

export const useCreateRequestSubscription = (profileId: string, options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (payload: ICreateRequestSubscriptionRequest) =>
      requestSubscriptionService.create(profileId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.subscriptions(profileId) });
    },
  });
};
