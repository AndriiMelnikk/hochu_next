import { useQuery } from '@tanstack/react-query';
import { requestSubscriptionService } from '../services/requestSubscriptionService';
import type { IGetRequestSubscriptionsRequest } from '../types/requests/GetRequestSubscriptions';
import { notificationKeys } from './queryKeys';

export const useRequestSubscriptions = (
  profileId?: string,
  params: IGetRequestSubscriptionsRequest = {},
) => {
  return useQuery({
    queryKey: notificationKeys.subscriptionsPage(profileId, params),
    queryFn: () => requestSubscriptionService.get(profileId!, params),
    enabled: !!profileId,
  });
};
