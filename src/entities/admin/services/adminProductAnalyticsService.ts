import type { AnalyticsRange, IProductAnalytics } from '../types/admin';
import { adminCall as call } from './adminHttp';

export const adminProductAnalyticsService = {
  get: (range: AnalyticsRange) => call<IProductAnalytics>(`/analytics?range=${range}`),
};
