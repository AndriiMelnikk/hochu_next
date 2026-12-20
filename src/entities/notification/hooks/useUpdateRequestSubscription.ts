import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { requestSubscriptionService } from '../services/requestSubscriptionService';
import type { IUpdateRequestSubscriptionRequest } from '../types/RequestSubscription';
import { notificationKeys } from './queryKeys';

export const useUpdateRequestSubscription = (profileId: string, options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: ({
      subscriptionId,
      payload,
    }: {
      subscriptionId: string;
      payload: IUpdateRequestSubscriptionRequest;
    }) => requestSubscriptionService.update(profileId, subscriptionId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.subscriptions(profileId) });
    },
  });
};
