'use client';

import { Suspense, useEffect } from 'react';
import { Check, Users, Zap } from 'lucide-react';
import { useLingui } from '@lingui/react';
import { toast } from 'sonner';

import { routes } from '@/app/router/routes';
import { LoginForm } from '@/features/auth/ui/LoginForm';
import { AuthFooterLink, AuthLayout, buildAuthHref } from '@/features/auth';

type LoginContentProps = {
  /** returnUrl та error читаються на сервері, щоб сторінка рендерилась без CSR-bailout */
  returnUrl?: string | null;
  error?: string | null;
};

export default function LoginContent({ returnUrl, error }: LoginContentProps) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const registerHref = buildAuthHref(routes.REGISTER, returnUrl);

  useEffect(() => {
    if (error) {
      toast.error(i18n._('auth.google.messages.error'));
    }
  }, [error, i18n]);

  return (
    <AuthLayout
      title={t('auth.login.title')}
      subtitle={t('auth.login.subtitle')}
      footer={
        <>
          <AuthFooterLink href={routes.FORGOT_PASSWORD}>
            {t('auth.login.forgotPassword')}
          </AuthFooterLink>
          <AuthFooterLink prompt={t('auth.login.noAccount')} href={registerHref}>
            {t('auth.login.registerLink')}
          </AuthFooterLink>
        </>
      }
      aside={{
        title: t('auth.login.info.title'),
        subtitle: t('auth.login.info.subtitle'),
        items: [
          {
            icon: Check,
            title: t('auth.login.features.security.title'),
            description: t('auth.login.features.security.desc'),
          },
          {
            icon: Users,
            title: t('auth.login.features.verified.title'),
            description: t('auth.login.features.verified.desc'),
          },
          {
            icon: Zap,
            title: t('auth.login.features.fast.title'),
            description: t('auth.login.features.fast.desc'),
          },
        ],
      }}
    >
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
