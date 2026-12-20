import { useMutation, useQueryClient } from '@tanstack/react-query';
import { telegramLinkService } from '../services/telegramLinkService';
import { notificationKeys } from './queryKeys';

export const useUnlinkTelegram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => telegramLinkService.unlink(),
    onSuccess: (status) => {
      queryClient.setQueryData(notificationKeys.telegramLink(), status);
    },
  });
};
