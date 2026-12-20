'use client';

import { useState } from 'react';
import { useLingui } from '@lingui/react';

import { useMe } from '@entities/user';
import { AuthPromptModal } from '@features/auth';
import { CreateRequestForm } from '@features/requests';
import { BuyerProfileRequired } from '@features/user';
import { routes } from '@/app/router/routes';
import { LoadingState } from '@/ui-v2';

export default function CreateRequestContent() {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const { data: user, isLoading, isError } = useMe();
  const [authPromptOpen, setAuthPromptOpen] = useState(false);

  // Гість теж заповнює форму; увійти просимо лише при публікації
  const isGuest = isError || !user;

  const renderContent = () => {
    if (isLoading) {
      return <LoadingState className="min-h-[30vh]" />;
    }

    if (!isGuest && user.profile.type !== 'buyer') {
      return <BuyerProfileRequired />;
    }

    return (
      <>
        <CreateRequestForm isGuest={isGuest} onGuestSubmit={() => setAuthPromptOpen(true)} />
        <AuthPromptModal
          open={authPromptOpen}
          onOpenChange={setAuthPromptOpen}
          title={t('request.create.authPrompt.title')}
          description={t('request.create.authPrompt.description')}
          returnUrl={routes.CREATE}
        />
      </>
    );
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-2 md:pt-4">
      <header className="mb-6">
        <h1 className="text-2xl font-[550] md:text-3xl">
          {t('request.create.titlePrefix')}{' '}
          <span className="text-v2-primary">{t('request.create.titleEmphasis')}</span>
        </h1>
        <p className="mt-1 text-v2-muted">{t('request.create.subtitle')}</p>
      </header>

      {renderContent()}
    </div>
  );
}
