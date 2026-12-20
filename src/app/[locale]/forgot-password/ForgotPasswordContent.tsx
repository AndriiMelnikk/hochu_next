'use client';

import { Mail, Zap } from 'lucide-react';
import { useLingui } from '@lingui/react';

import { routes } from '@/app/router/routes';
import { AuthFooterLink, AuthLayout, ForgotPasswordForm } from '@/features/auth';

export default function ForgotPasswordContent() {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  return (
    <AuthLayout
      title={t('auth.forgotPassword.title')}
      subtitle={t('auth.forgotPassword.subtitle')}
      footer={
        <AuthFooterLink prompt={t('auth.forgotPassword.rememberPassword')} href={routes.LOGIN}>
          {t('auth.forgotPassword.loginLink')}
        </AuthFooterLink>
      }
      aside={{
        title: t('auth.forgotPassword.info.title'),
        subtitle: t('auth.forgotPassword.info.subtitle'),
        items: [
          {
            icon: Mail,
            title: t('auth.forgotPassword.info.step1.title'),
            description: t('auth.forgotPassword.info.step1.desc'),
          },
          {
            icon: Zap,
            title: t('auth.forgotPassword.info.step2.title'),
            description: t('auth.forgotPassword.info.step2.desc'),
          },
        ],
      }}
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
