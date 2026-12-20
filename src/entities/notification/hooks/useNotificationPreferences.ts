import { useQuery } from '@tanstack/react-query';
import { notificationPreferenceService } from '../services/notificationPreferenceService';
import { notificationKeys } from './queryKeys';

export const useNotificationPreferences = (profileId?: string) => {
  return useQuery({
    queryKey: notificationKeys.preferences(profileId),
    queryFn: () => notificationPreferenceService.getByProfileId(profileId!),
    enabled: !!profileId,
  });
};
