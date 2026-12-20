'use client';

import { useLingui } from '@lingui/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Phone,
  Mail,
  Globe,
  Instagram,
  Facebook,
  Send,
  MessageCircle,
  MessageSquare,
} from 'lucide-react';

import {
  updateContactsSchema,
  useUpdateContacts,
  type IUser,
  type ContactChannel,
} from '@entities/user';
import { useAuthStore } from '@entities/auth';
import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  ModalBody,
  ModalFooter,
} from '@/ui-v2';

interface ContactFormData {
  contacts: Partial<Record<ContactChannel, string>>;
}

interface EditContactChannelsFormProps {
  user: IUser;
  onSuccess?: () => void;
  /** У модалці: поля прокручуються в тілі, кнопки — у закріпленому футері. */
  variant?: 'page' | 'modal';
  onCancel?: () => void;
}

const CHANNEL_ICONS: Record<ContactChannel, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  phone: Phone,
  email: Mail,
  website: Globe,
  instagram: Instagram,
  facebook: Facebook,
  telegram: Send,
  viber: MessageSquare,
  whatsapp: MessageCircle,
};

/** Тип поля під канал: правильна клавіатура на мобільному й автозаповнення */
const PHONE_INPUT = { type: 'tel', inputMode: 'tel', autoComplete: 'tel' } as const;
const HANDLE_INPUT = { autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false } as const;
const CHANNEL_INPUT_PROPS: Partial<
  Record<
    ContactChannel,
    Pick<
      React.InputHTMLAttributes<HTMLInputElement>,
      'type' | 'inputMode' | 'autoComplete' | 'autoCapitalize' | 'autoCorrect' | 'spellCheck'
    >
  >
> = {
  phone: PHONE_INPUT,
  viber: PHONE_INPUT,
  whatsapp: PHONE_INPUT,
  email: { type: 'email', autoComplete: 'email', spellCheck: false },
  telegram: HANDLE_INPUT,
  instagram: HANDLE_INPUT,
  facebook: HANDLE_INPUT,
  website: { type: 'url', inputMode: 'url', autoComplete: 'url', spellCheck: false },
};

const BUYER_CHANNELS: ContactChannel[] = ['phone', 'email', 'telegram'];
const SELLER_CHANNELS: ContactChannel[] = [
  'phone',
  'email',
  'telegram',
  'viber',
  'whatsapp',
  'instagram',
  'facebook',
  'website',
];

export const EditContactChannelsForm = ({
  user,
  onSuccess,
  variant = 'page',
  onCancel,
}: EditContactChannelsFormProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const { setUser } = useAuthStore();
  const updateContacts = useUpdateContacts(user.profile._id, {
    meta: {
      successMessage: t('profile.contacts.success') || 'Контактні дані успішно оновлено',
      errorMessage: t('profile.contacts.error') || 'Сталася помилка при оновленні контактів',
    },
  });
  const isSubmitting = updateContacts.isPending;

  const profileType = user.profile.type;
  const activeChannels = profileType === 'seller' ? SELLER_CHANNELS : BUYER_CHANNELS;

  const form = useForm<ContactFormData>({
    resolver: zodResolver(updateContactsSchema),
    defaultValues: {
      contacts: activeChannels.reduce(
        (acc, channel) => {
          acc[channel] = user.profile.contacts?.[channel] ?? '';
          return acc;
        },
        {} as Record<ContactChannel, string>,
      ),
    },
  });

  const { handleSubmit, control } = form;

  const onSubmit = async (data: ContactFormData) => {
    try {
      // Фільтруємо порожні значення перед відправкою
      const filteredContacts = Object.fromEntries(
        Object.entries(data.contacts || {}).filter(
          ([_, value]) => value !== '' && value !== null && value !== undefined,
        ),
      );
      const updatedProfile = await updateContacts.mutateAsync(filteredContacts);
      setUser({ ...user, profile: updatedProfile });
      onSuccess?.();
    } catch {
      // Тост помилки показує мутація (meta.errorMessage)
    }
  };

  const fields = (
    <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
      {activeChannels.map((channel) => {
        const Icon = CHANNEL_ICONS[channel];
        return (
          <FormField
            key={channel}
            control={control}
            name={`contacts.${channel}`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-full bg-v2-info-bg">
                    <Icon className="size-4 text-v2-primary" />
                  </span>
                  {t(`contact.channel.${channel}`) || channel}
                </FormLabel>
                <FormControl>
                  <Input
                    {...CHANNEL_INPUT_PROPS[channel]}
                    {...field}
                    value={field.value || ''}
                    disabled={isSubmitting}
                    placeholder={
                      t(`contact.channel.${channel}.placeholder`) ||
                      `Введіть ${t(`contact.channel.${channel}`)}`
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      })}
    </div>
  );

  const submitLabel = t('profile.contacts.submit') || 'Зберегти контакти';

  if (variant === 'modal') {
    return (
      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <ModalBody className="pt-6">
            <p className="mb-5 rounded-v2-lg bg-v2-surface-subtle px-3 py-2 text-sm text-v2-muted">
              {t('profile.contacts.hintOne')}
            </p>
            {fields}
          </ModalBody>
          <ModalFooter className="py-4">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
                {t('common.cancel')}
              </Button>
            )}
            <Button type="submit" loading={isSubmitting}>
              {submitLabel}
            </Button>
          </ModalFooter>
        </form>
      </Form>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {fields}
        <Button type="submit" className="w-full" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </form>
    </Form>
  );
};

export default EditContactChannelsForm;
