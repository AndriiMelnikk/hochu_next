import type { AnalyticsRange, TrafficAnalyticsResponse } from '../types/admin';
import { adminCall as call } from './adminHttp';

export const adminTrafficService = {
  get: (range: AnalyticsRange) =>
    call<TrafficAnalyticsResponse>(`/analytics/traffic?range=${range}`),
};
