import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationPreferenceService } from '../services/notificationPreferenceService';
import type { MutationUiOptions } from '@shared/api';
import type {
  INotificationPreferences,
  IUpdateNotificationPreferencesRequest,
} from '../types/NotificationPreferences';
import { notificationKeys } from './queryKeys';

export const useUpdateNotificationPreferences = (profileId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: IUpdateNotificationPreferencesRequest) =>
      notificationPreferenceService.update(profileId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.preferences(profileId) });
    },
  });
};

export interface PreferencesPatchJob {
  profileId: string;
  patch: IUpdateNotificationPreferencesRequest;
}

/** Накладає часткові зміни категорій на поточні налаштування (для оптимістичного оновлення). */
function mergePreferences(
  prefs: INotificationPreferences,
  patch: IUpdateNotificationPreferencesRequest,
): INotificationPreferences {
  const next = { ...prefs } as unknown as Record<string, object>;
  for (const [key, value] of Object.entries(patch)) {
    next[key] = { ...next[key], ...value };
  }
  return next as unknown as INotificationPreferences;
}

const SAVE_PREFERENCES = ['save-notification-preferences'];

/**
 * Зміна налаштувань кількох профілів однією дією (один PATCH на профіль).
 * Оптимістична: UI змінюється одразу, при помилці повертається попередній стан.
 * Перемикачі можна клацати підряд: запити йдуть по черзі (`scope`), а дані з сервера
 * перечитуються після останнього, щоб проміжна відповідь не смикала повзунки.
 */
export const useUpdateNotificationPreferencesBatch = (options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationKey: SAVE_PREFERENCES,
    scope: { id: SAVE_PREFERENCES[0] },
    mutationFn: (jobs: PreferencesPatchJob[]) =>
      Promise.all(
        jobs.map(({ profileId, patch }) => notificationPreferenceService.update(profileId, patch)),
      ),
    onMutate: async (jobs) => {
      const keys = jobs.map(({ profileId }) => notificationKeys.preferences(profileId));
      await Promise.all(keys.map((queryKey) => queryClient.cancelQueries({ queryKey })));
      const previous = jobs.map(({ profileId, patch }) => {
        const queryKey = notificationKeys.preferences(profileId);
        const prefs = queryClient.getQueryData<INotificationPreferences>(queryKey);
        if (prefs) queryClient.setQueryData(queryKey, mergePreferences(prefs, patch));
        return { queryKey, prefs };
      });
      return { previous };
    },
    onError: (_error, _jobs, context) => {
      context?.previous.forEach(({ queryKey, prefs }) => queryClient.setQueryData(queryKey, prefs));
    },
    onSettled: (_data, _error, jobs) => {
      if (queryClient.isMutating({ mutationKey: SAVE_PREFERENCES }) > 1) return;
      jobs.forEach(({ profileId }) => {
        void queryClient.invalidateQueries({ queryKey: notificationKeys.preferences(profileId) });
      });
    },
  });
};
