import { useQuery } from '@tanstack/react-query';
import { reviewService } from '../services/reviewService';
import { IGetReviewsRequest } from '../types';
import { reviewKeys } from './queryKeys';

export const useReviews = (params: IGetReviewsRequest) => {
  return useQuery({
    queryKey: reviewKeys.list(params),
    queryFn: () => reviewService.get(params),
    enabled: !!params.targetProfileId || !!params.authorProfileId,
  });
};
