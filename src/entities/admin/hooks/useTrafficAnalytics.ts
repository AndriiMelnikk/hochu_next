'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminTrafficService } from '../services/adminTrafficService';
import type { AnalyticsRange } from '../types/admin';

/** Трафік сайту з Google Analytics 4 за вибраний період. */
export function useTrafficAnalytics(range: AnalyticsRange) {
  return useQuery({
    queryKey: ['admin', 'traffic', range],
    queryFn: () => adminTrafficService.get(range),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}
