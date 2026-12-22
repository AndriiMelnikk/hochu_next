'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminTelegramService } from '../services/adminTelegramService';

const ADMIN_TELEGRAM_KEY = ['admin', 'telegram'] as const;

/** `poll` — поки чекаємо, що співробітник натисне Start у боті. */
export function useAdminTelegramStatus({ poll = false }: { poll?: boolean } = {}) {
  return useQuery({
    queryKey: ADMIN_TELEGRAM_KEY,
    queryFn: adminTelegramService.status,
    staleTime: 30_000,
    retry: false,
    refetchInterval: poll ? 3000 : false,
  });
}

export function useAdminTelegramMutations() {
  const queryClient = useQueryClient();
  const createLinkToken = useMutation({ mutationFn: adminTelegramService.createLinkToken });
  const unlink = useMutation({
    mutationFn: adminTelegramService.unlink,
    onSuccess: (status) => queryClient.setQueryData(ADMIN_TELEGRAM_KEY, status),
  });
  return { createLinkToken, unlink };
}
