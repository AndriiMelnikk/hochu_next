'use client';

import { useState } from 'react';
import { useLingui } from '@lingui/react';

import { useMe } from '@entities/user';
import { AuthPromptModal } from '@features/auth';
import { CreateRequestForm } from '@features/requests';
import { BuyerProfileRequired } from '@features/user';
import { routes } from '@/app/router/routes';
import { Container, LoadingState, PageHeader } from '@/ui-v2';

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
    <Container size="sm">
      <PageHeader
        title={
          <>
            {t('request.create.titlePrefix')}{' '}
            <span className="text-v2-primary">{t('request.create.titleEmphasis')}</span>
          </>
        }
        subtitle={t('request.create.subtitle')}
      />

      {renderContent()}
    </Container>
  );
}
