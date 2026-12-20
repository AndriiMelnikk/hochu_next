import { useQuery } from '@tanstack/react-query';
import { notificationService } from '../services/notificationService';
import type { IGetNotificationsRequest } from '../types/requests/GetNotifications';
import { notificationKeys } from './queryKeys';

export const useNotifications = (params: IGetNotificationsRequest, enabled = true) => {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => notificationService.get(params),
    enabled,
    retry: 1,
  });
};
