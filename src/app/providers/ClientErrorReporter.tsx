'use client';

import { useEffect } from 'react';
import { errorDetails, reportClientError } from '@shared/api/reportClientError';

/** Ловить необроблені помилки JavaScript і відхилені проміси на всіх сторінках сайту. */
export function ClientErrorReporter() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      reportClientError({
        ...errorDetails(event.error ?? event.message),
        message: event.error?.message ?? event.message,
        kind: 'error',
      });
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      reportClientError({ ...errorDetails(event.reason), kind: 'unhandledrejection' });
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return null;
}
