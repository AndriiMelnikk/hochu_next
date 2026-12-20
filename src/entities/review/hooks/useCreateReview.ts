import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewService } from '../services/reviewService';
import { ICreateReviewRequest } from '../types/requests/CreateReview';
import { reviewKeys } from './queryKeys';
import { userKeys } from '@entities/user/@x/review';

export const useCreateReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ICreateReviewRequest) => reviewService.create(data),
    onSuccess: (_, variables) => {
      // Нові відгук і рейтинг: оновлюємо всі списки відгуків, статистику та профіль автора відгуку.
      void queryClient.invalidateQueries({ queryKey: reviewKeys.all });
      void queryClient.invalidateQueries({ queryKey: userKeys.profile(variables.targetProfileId) });
    },
  });
};
