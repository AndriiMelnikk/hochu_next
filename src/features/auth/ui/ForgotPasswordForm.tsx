'use client';

import { focusFirstInvalidField } from '@/shared/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForgotPassword, type IForgotPasswordRequest } from '@entities/auth';
import { z } from 'zod';
import { useMemo } from 'react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@/ui-v2';

const getForgotPasswordSchema = (t: (id: string) => string) =>
  z.object({
    email: z.string().email(t('auth.validation.emailInvalid')),
  });

export const ForgotPasswordForm = () => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const forgotPasswordSchema = useMemo(
    () => getForgotPasswordSchema(t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.locale],
  );

  const form = useForm<IForgotPasswordRequest>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const { handleSubmit, control } = form;
  const forgotPassword = useForgotPassword({
    meta: { successMessage: t('auth.forgotPassword.messages.success') },
  });
  const isSubmitting = forgotPassword.isPending;

  const onSubmit = async (data: IForgotPasswordRequest) => {
    try {
      await forgotPassword.mutateAsync(data);
    } catch {
      // Навмисно загальний текст: не підказуємо, чи існує акаунт з такою поштою
      toast.error(t('auth.forgotPassword.messages.error'));
    }
  };

  // Помилки показані під полями — лише ведемо до першої
  const onInvalid = () => focusFirstInvalidField();

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4">
        <FormField
          control={control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('auth.forgotPassword.form.email.label')}</FormLabel>
              <FormControl>
                <Input
                  autoComplete="email"
                  spellCheck={false}
                  type="email"
                  placeholder={t('auth.forgotPassword.form.email.placeholder')}
                  {...field}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" loading={isSubmitting}>
          {t('auth.forgotPassword.form.submit.default')}
        </Button>
      </form>
    </Form>
  );
};
