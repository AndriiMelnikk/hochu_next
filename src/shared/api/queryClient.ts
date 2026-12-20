import { MutationCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from './errors';

/**
 * Тости мутацій. Компонент передає вже перекладені тексти, а показ бере на себе
 * QueryClient, тож у компонентах не потрібні try/catch заради тостів.
 *
 *   const accept = useAcceptProposal(requestId, {
 *     meta: { successMessage: t('proposal.accept.success'), errorMessage: t('proposal.accept.error') },
 *   });
 *
 * Обидва поля необов'язкові: без `errorMessage` помилку обробляє сам компонент
 * (наприклад, показує її біля поля форми).
 */
export type MutationToastMeta = {
  /** Тост після успіху. */
  successMessage?: string;
  /** Запасний текст тосту помилки, якщо бекенд не повернув свого (див. getErrorMessage). */
  errorMessage?: string;
};

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: MutationToastMeta;
  }
}

/** Опції, які приймає кожен хук мутації в entities: поки лише тексти тостів. */
export type MutationUiOptions = { meta?: MutationToastMeta };

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
        refetchOnWindowFocus: false,
      },
    },
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _context, mutation) => {
        const message = mutation.meta?.successMessage;
        if (message) toast.success(message);
      },
      onError: (error, _variables, _context, mutation) => {
        const fallback = mutation.meta?.errorMessage;
        if (fallback) toast.error(getErrorMessage(error, fallback));
      },
    }),
  });
}
