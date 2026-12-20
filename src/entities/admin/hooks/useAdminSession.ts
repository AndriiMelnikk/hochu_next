'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

/** Код відмови входу, який повертає /api/admin-session (або 'network'). */
export class AdminLoginError extends Error {
  constructor(
    public readonly code: 'too_many_attempts' | 'not_configured' | 'invalid' | 'network',
  ) {
    super(code);
    this.name = 'AdminLoginError';
  }
}

/**
 * Вхід в адмінку (httpOnly-сесія через /api/admin-session).
 * Після успіху прибирає кеш попередньої сесії (профіль, ролі).
 */
export function useAdminLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: { login: string; password: string }) => {
      let res: Response;
      try {
        res = await fetch('/api/admin-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        });
      } catch {
        throw new AdminLoginError('network');
      }
      if (res.ok) return;
      const code = ((await res.json().catch(() => ({}))) as { error?: string }).error;
      throw new AdminLoginError(
        code === 'too_many_attempts' || code === 'not_configured' ? code : 'invalid',
      );
    },
    onSuccess: () => queryClient.removeQueries({ queryKey: ['admin'] }),
  });
}
