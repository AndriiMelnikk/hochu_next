'use client';

import { focusFirstInvalidField } from '@/shared/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { loginSchema } from '@entities/auth/schemas/authSchema';
import { useLocalizedRouter } from '@/shared/hooks/useLocalizedRouter';
import { toast } from 'sonner';
import { useLogin, type ILoginRequest } from '@/entities/auth';
import { applyServerFieldErrors, getErrorMessage } from '@shared/api';
import { useLingui } from '@lingui/react';
import { GoogleSignInButton } from './GoogleSignInButton';
import { RETURN_URL_PARAM, resolvePostAuthRedirect } from '../lib/returnUrl';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Separator,
} from '@/ui-v2';

export const LoginForm = () => {
  const router = useLocalizedRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get(RETURN_URL_PARAM);
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const login = useLogin({ meta: { successMessage: t('auth.login.messages.success') } });
  const isLoading = login.isPending;

  const form = useForm<ILoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { handleSubmit, setError, control } = form;

  const onSubmit = async (data: ILoginRequest) => {
    try {
      await login.mutateAsync(data);
      router.push(resolvePostAuthRedirect(returnUrl));
    } catch (err) {
      // Помилка поля — під полем; тост лише для загальної помилки
      if (applyServerFieldErrors(err, ['email', 'password'] as const, setError)) {
        focusFirstInvalidField();
      } else {
        toast.error(getErrorMessage(err, t('auth.login.messages.error')));
      }
    }
  };

  // Помилки показані під полями — лише ведемо до першої
  const onInvalid = () => focusFirstInvalidField();

  return (
    <div className="space-y-4">
      <GoogleSignInButton returnUrl={returnUrl} disabled={isLoading} />

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <Separator />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-v2-surface px-2 text-v2-muted">{t('auth.google.divider')}</span>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4">
          <FormField
            control={control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('auth.login.form.email.label')}</FormLabel>
                <FormControl>
                  <Input
                    autoComplete="email"
                    spellCheck={false}
                    type="email"
                    placeholder={t('auth.login.form.email.placeholder')}
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('auth.login.form.password.label')}</FormLabel>
                <FormControl>
                  <Input
                    autoComplete="current-password"
                    type="password"
                    placeholder={t('auth.login.form.password.placeholder')}
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" loading={isLoading}>
            {t('auth.login.form.submit.default')}
          </Button>
        </form>
      </Form>
    </div>
  );
};
