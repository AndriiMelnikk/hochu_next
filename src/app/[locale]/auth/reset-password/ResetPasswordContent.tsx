'use client';

import { Lock } from 'lucide-react';
import { useLingui } from '@lingui/react';

import { routes } from '@/app/router/routes';
import { AuthFooterLink, AuthLayout, ResetPasswordForm } from '@/features/auth';

interface ResetPasswordContentProps {
  token: string | null;
}

export default function ResetPasswordContent({ token }: ResetPasswordContentProps) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  if (!token) {
    return (
      <AuthLayout
        title={t('auth.resetPassword.noToken.title')}
        subtitle={t('auth.resetPassword.noToken.subtitle')}
      >
        <AuthFooterLink href={routes.FORGOT_PASSWORD}>
          {t('auth.resetPassword.noToken.requestLink')}
        </AuthFooterLink>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={t('auth.resetPassword.title')}
      subtitle={t('auth.resetPassword.subtitle')}
      footer={
        <AuthFooterLink prompt={t('auth.resetPassword.rememberPassword')} href={routes.LOGIN}>
          {t('auth.resetPassword.loginLink')}
        </AuthFooterLink>
      }
      aside={{
        title: t('auth.resetPassword.info.title'),
        subtitle: t('auth.resetPassword.info.subtitle'),
        items: [
          {
            icon: Lock,
            title: t('auth.resetPassword.info.security.title'),
            description: t('auth.resetPassword.info.security.desc'),
          },
        ],
      }}
    >
      <ResetPasswordForm token={token} />
    </AuthLayout>
  );
}
