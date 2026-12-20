'use client';

import { useEffect } from 'react';
import { useLingui } from '@lingui/react';
import { Button, ErrorState } from '@/ui-v2';
import { reportClientError } from '@shared/api/reportClientError';

/**
 * Межа помилок для сторінок: якщо серверний компонент чи рендер упав,
 * показуємо зрозумілий стан із повтором замість білого екрана.
 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  useEffect(() => {
    console.error(error);
    reportClientError({
      message: error.message,
      name: error.name,
      stack: error.stack,
      digest: error.digest,
      kind: 'react',
    });
  }, [error]);

  return (
    <div className="ui-v2 flex min-h-[60dvh] flex-col items-center justify-center gap-2 px-4 text-center">
      <ErrorState message={t('common.error.title')} className="py-0" />
      <p className="max-w-md text-v2-muted">{t('common.error.description')}</p>
      <Button className="mt-4" onClick={reset}>
        {t('common.error.retry')}
      </Button>
    </div>
  );
}
