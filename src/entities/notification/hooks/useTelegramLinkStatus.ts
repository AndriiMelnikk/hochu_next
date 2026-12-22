import { useQuery } from '@tanstack/react-query';
import { telegramLinkService } from '../services/telegramLinkService';
import type { ITelegramLinkStatus } from '../types/TelegramLink';
import { notificationKeys } from './queryKeys';

const UNLINKED: ITelegramLinkStatus = { linked: false };

/** `poll` — поки чекаємо, що людина натисне Start у боті. */
export const useTelegramLinkStatus = (enabled = true, poll = false) => {
  return useQuery({
    queryKey: notificationKeys.telegramLink(),
    queryFn: async () => {
      try {
        return await telegramLinkService.getStatus();
      } catch {
        // Backend not ready yet — treat as unlinked so settings UI still works.
        return UNLINKED;
      }
    },
    enabled,
    staleTime: 30_000,
    retry: false,
    refetchInterval: (query) => (poll && !query.state.data?.linked ? 3000 : false),
  });
};
