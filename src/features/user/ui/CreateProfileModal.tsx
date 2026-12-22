'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLingui } from '@lingui/react';

import {
  useCreateProfile,
  createProfileSchema,
  type ICreateProfileRequest,
  type IProfile,
  type ProfileType,
} from '@entities/user';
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

interface CreateProfileModalProps {
  type: ProfileType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (profile: IProfile) => void;
}

export const CreateProfileModal = ({
  type,
  open,
  onOpenChange,
  onSuccess,
}: CreateProfileModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);
  const typeLabel = t(`profile.type.${type}`);
  const createProfileMutation = useCreateProfile({
    meta: {
      successMessage: t('profile.create.success', { type: typeLabel }),
      errorMessage: t('profile.create.error'),
    },
  });

  const form = useForm<ICreateProfileRequest>({
    resolver: zodResolver(createProfileSchema),
    defaultValues: {
      name: '',
      lastName: '',
      type,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({ name: '', lastName: '', type });
    }
  }, [open, type, form]);

  const handleSubmit = async (data: ICreateProfileRequest) => {
    try {
      const profile = await createProfileMutation.mutateAsync({ ...data, type });
      form.reset();
      onOpenChange(false);
      onSuccess?.(profile);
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
          <ModalTitle>{t(`profile.create.title.${type}`)}</ModalTitle>
          <ModalDescription>{t(`profile.create.description.${type}`)}</ModalDescription>
        </ModalHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="flex min-h-0 flex-1 flex-col">
            <ModalBody className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.edit.nameLabel')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder={t('profile.create.namePlaceholder')}
                        disabled={createProfileMutation.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('profile.create.lastNameLabel')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        value={field.value ?? ''}
                        placeholder={t('profile.create.lastNamePlaceholder')}
                        disabled={createProfileMutation.isPending}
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
                disabled={createProfileMutation.isPending}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" loading={createProfileMutation.isPending}>
                {t('profile.create.submit')}
              </Button>
            </ModalFooter>
          </form>
        </Form>
      </ModalContent>
    </Modal>
  );
};
