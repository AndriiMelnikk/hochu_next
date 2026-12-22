'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLingui } from '@lingui/react';

import {
  useChangePassword,
  changePasswordSchema,
  type IChangePasswordRequest,
} from '@entities/auth';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/ui-v2';

interface ChangePasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const ChangePasswordModal = ({
  open,
  onOpenChange,
  onSuccess,
}: ChangePasswordModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const changePasswordMutation = useChangePassword({
    meta: {
      successMessage: t('auth.changePasswordSuccess'),
      errorMessage: t('auth.changePasswordError'),
    },
  });

  const form = useForm<IChangePasswordRequest>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({ oldPassword: '', newPassword: '' });
    }
  }, [open, form]);

  const handleSubmit = async (data: IChangePasswordRequest) => {
    try {
      await changePasswordMutation.mutateAsync(data);
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    } catch {
      // Тост помилки показує мутація (meta.errorMessage)
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) form.reset();
    onOpenChange(next);
  };

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>{t('profile.security.changePassword')}</ModalTitle>
          <ModalDescription>{t('profile.security.changePasswordDescription')}</ModalDescription>
        </ModalHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex min-h-0 flex-1 flex-col">
            <ModalBody className="space-y-4">
              <FormField
                control={form.control}
                name="oldPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.oldPassword')}</FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="current-password"
                        {...field}
                        type="password"
                        placeholder="******"
                        disabled={changePasswordMutation.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('auth.newPassword')}</FormLabel>
                    <FormControl>
                      <Input
                        autoComplete="new-password"
                        {...field}
                        type="password"
                        placeholder="******"
                        disabled={changePasswordMutation.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </ModalBody>
            <ModalFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={changePasswordMutation.isPending}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" loading={changePasswordMutation.isPending}>
                {t('common.save')}
              </Button>
            </ModalFooter>
          </form>
        </Form>
      </ModalContent>
    </Modal>
  );
};
