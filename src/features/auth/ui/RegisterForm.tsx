'use client';

import { FieldErrors, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { useLocalizedRouter } from '@/shared/hooks/useLocalizedRouter';
import { registerSchema, useRegister, type IRegisterRequest } from '@/entities/auth';
import { applyServerFieldErrors, getErrorMessage } from '@shared/api';
import { toast } from 'sonner';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from '@/ui-v2';

const REGISTER_FIELDS = ['email', 'name', 'lastName', 'password', 'type'] as const;

export const RegisterForm = ({ defaultType = 'buyer' }: { defaultType?: 'buyer' | 'seller' }) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const router = useLocalizedRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get(RETURN_URL_PARAM);
  const registerUser = useRegister({ meta: { successMessage: t('auth.register.form.success') } });
  const isLoading = registerUser.isPending;

  const form = useForm<IRegisterRequest>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      lastName: '',
      email: '',
      password: '',
      type: defaultType,
    },
  });

  const { handleSubmit, setError, control } = form;

  const onSubmit = async (data: IRegisterRequest) => {
    try {
      await registerUser.mutateAsync(data);
      router.push(resolvePostAuthRedirect(returnUrl));
    } catch (err) {
      const fieldMessage = applyServerFieldErrors(err, REGISTER_FIELDS, setError);
      toast.error(fieldMessage ?? getErrorMessage(err, t('auth.register.form.error')));
    }
  };

  const onInvalid = (errors: FieldErrors<IRegisterRequest>) => {
    Object.values(errors).forEach((error) => {
      if (error.message) {
        toast.error(error.message as string);
      }
    });
  };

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('auth.register.form.nameLabel')}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('auth.register.form.namePlaceholder')}
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('auth.register.form.lastNameLabel')}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('auth.register.form.lastNamePlaceholder')}
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('auth.register.form.emailLabel')}</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder={t('auth.register.form.emailPlaceholder')}
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('auth.register.form.passwordLabel')}</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder={t('auth.register.form.passwordPlaceholder')}
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('auth.register.form.roleLabel')}</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('auth.register.form.rolePlaceholder')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="buyer">{t('auth.register.form.roleBuyer')}</SelectItem>
                    <SelectItem value="seller">{t('auth.register.form.roleSeller')}</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" loading={isLoading}>
            {t('auth.register.form.submit')}
          </Button>
        </form>
      </Form>
    </div>
  );
};
