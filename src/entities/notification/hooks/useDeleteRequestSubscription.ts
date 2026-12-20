import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { requestSubscriptionService } from '../services/requestSubscriptionService';
import { notificationKeys } from './queryKeys';

export const useDeleteRequestSubscription = (profileId: string, options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (subscriptionId: string) =>
      requestSubscriptionService.delete(profileId, subscriptionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.subscriptions(profileId) });
    },
  });
};
