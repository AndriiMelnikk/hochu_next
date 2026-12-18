'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminProductAnalyticsService } from '../services/adminProductAnalyticsService';
import type { AnalyticsRange } from '../types/admin';

/** Продуктові показники платформи з бази за вибраний період. */
export function useProductAnalytics(range: AnalyticsRange) {
  return useQuery({
    queryKey: ['admin', 'product-analytics', range],
    queryFn: () => adminProductAnalyticsService.get(range),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}
