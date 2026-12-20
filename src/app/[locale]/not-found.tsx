'use client';

import Link from '@/shared/ui/link';
import { routes } from '@/app/router/routes';
import { useLingui } from '@lingui/react';
import { Button, Heading } from '@/ui-v2';

export default function NotFoundPage() {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  return (
    <div className="-mb-12 -mt-8 flex min-h-[75dvh] items-center justify-center bg-v2-surface-subtle">
      <div className="px-4 text-center">
        <Heading level="h1" as="h1" className="mb-4">
          {t('common.notFound.code')}
        </Heading>
        <p className="mb-4 text-xl text-v2-muted">{t('common.notFound.title')}</p>
        <p className="mb-6 text-sm text-v2-muted">{t('common.notFound.description')}</p>
        <Button asChild>
          <Link href={routes.HOME}>{t('common.notFound.backToHome')}</Link>
        </Button>
      </div>
    </div>
  );
}
