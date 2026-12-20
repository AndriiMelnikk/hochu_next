'use client';

import { Suspense, useState } from 'react';
import { ArrowLeft, CircleCheck, CircleDollarSign, MessageCircle } from 'lucide-react';
import { useLingui } from '@lingui/react';

import { routes } from '@/app/router/routes';
import {
  AuthFooterLink,
  AuthLayout,
  RegisterForm,
  RoleChoice,
  buildAuthHref,
  type RegisterRole,
} from '@/features/auth';
import { Button, Container, PageHeader } from '@/ui-v2';

export default function RegisterContent({ returnUrl }: { returnUrl?: string | null }) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const loginHref = buildAuthHref(routes.LOGIN, returnUrl);
  const [role, setRole] = useState<RegisterRole | null>(null);

  const loginLink = (
    <AuthFooterLink prompt={t('auth.register.alreadyHaveAccount')} href={loginHref}>
      {t('auth.register.loginLink')}
    </AuthFooterLink>
  );

  if (!role) {
    return (
      <Container size="md">
        <PageHeader title={t('auth.register.choice.title')} align="center" />
        <RoleChoice onChoose={setRole} />
        <div className="mt-6 text-center text-sm">{loginLink}</div>
      </Container>
    );
  }

  return (
    <AuthLayout
      title={t('auth.register.title')}
      subtitle={t('auth.register.subtitle')}
      back={
        <Button variant="ghost" size="sm" className="-ml-3" onClick={() => setRole(null)}>
          <ArrowLeft aria-hidden />
          {t('auth.register.choice.back')}
        </Button>
      }
      footer={loginLink}
      aside={{
        title: t('auth.register.welcomeTitle'),
        subtitle: t('auth.register.welcomeSubtitle'),
        items: [
          {
            icon: CircleDollarSign,
            title: t('auth.register.benefit1.title'),
            description: t('auth.register.benefit1.description'),
          },
          {
            icon: CircleCheck,
            title: t('auth.register.benefit2.title'),
            description: t('auth.register.benefit2.description'),
          },
          {
            icon: MessageCircle,
            title: t('auth.register.benefit3.title'),
            description: t('auth.register.benefit3.description'),
          },
        ],
      }}
    >
      <Suspense fallback={null}>
        <RegisterForm defaultType={role} />
      </Suspense>
    </AuthLayout>
  );
}
