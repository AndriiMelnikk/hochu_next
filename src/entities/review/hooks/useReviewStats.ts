import { useQuery } from '@tanstack/react-query';
import { reviewService } from '../services/reviewService';
import { reviewKeys } from './queryKeys';

export const useReviewStats = (targetProfileId: string) => {
  return useQuery({
    queryKey: reviewKeys.stats(targetProfileId),
    queryFn: () => reviewService.getStats(targetProfileId),
    enabled: !!targetProfileId,
  });
};
