'use client';

import { useState } from 'react';
import { useLingui } from '@lingui/react';
import { toast } from 'sonner';
import {
  DEFAULT_NOTIFICATION_CHANNELS,
  channelsForEnabled,
  useCreateRequestSubscription,
  useTelegramLinkStatus,
  useUpdateRequestSubscription,
  type IRequestSubscription,
  type NotificationChannel,
} from '@/entities/notification';
import { CategoryChipsSelect } from './CategoryChipsSelect';
import { NotificationChannelsSelect } from './NotificationChannelsSelect';
import {
  Button,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Switch,
  CityCombobox,
} from '@/ui-v2';

interface RequestSubscriptionModalProps {
  sellerProfileId: string;
  subscription?: IRequestSubscription | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const RequestSubscriptionModal = ({
  sellerProfileId,
  subscription,
  open,
  onOpenChange,
  onSuccess,
}: RequestSubscriptionModalProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const isEdit = !!subscription;
  const { data: telegramStatus } = useTelegramLinkStatus();
  const telegramLinked = telegramStatus?.linked ?? false;

  const [categories, setCategories] = useState<string[]>([]);
  const [location, setLocation] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [channels, setChannels] = useState<NotificationChannel[]>(DEFAULT_NOTIFICATION_CHANNELS);

  const { mutateAsync: createSubscription, isPending: isCreating } =
    useCreateRequestSubscription(sellerProfileId);
  const { mutateAsync: updateSubscription, isPending: isUpdating } =
    useUpdateRequestSubscription(sellerProfileId);

  // Скидаємо форму під час рендеру, коли модалка відкривається або змінюється підписка
  // (замість useEffect — без зайвого повторного рендеру).
  const [syncedWith, setSyncedWith] = useState<{
    open: boolean;
    subscription?: IRequestSubscription | null;
    telegramLinked: boolean;
  } | null>(null);
  if (
    !syncedWith ||
    syncedWith.open !== open ||
    syncedWith.subscription !== subscription ||
    syncedWith.telegramLinked !== telegramLinked
  ) {
    setSyncedWith({ open, subscription, telegramLinked });
    if (open) {
      setCategories(subscription?.categories ?? []);
      setLocation(subscription?.location ?? '');
      setBudgetMin(subscription?.budgetMin != null ? String(subscription.budgetMin) : '');
      setBudgetMax(subscription?.budgetMax != null ? String(subscription.budgetMax) : '');
      setEnabled(subscription?.enabled ?? true);
      setChannels(
        channelsForEnabled(
          subscription?.enabled ?? true,
          subscription?.channels ?? DEFAULT_NOTIFICATION_CHANNELS,
          { telegramLinked },
        ),
      );
    }
  }

  const handleEnabledChange = (nextEnabled: boolean) => {
    setEnabled(nextEnabled);
    setChannels(channelsForEnabled(nextEnabled, channels, { telegramLinked }));
  };

  const handleSubmit = async () => {
    const payload = {
      categories,
      location: location || null,
      budgetMin: budgetMin ? Number(budgetMin) : null,
      budgetMax: budgetMax ? Number(budgetMax) : null,
      enabled,
      channels: enabled ? channels : [],
    };

    try {
      if (isEdit && subscription) {
        await updateSubscription({ subscriptionId: subscription._id, payload });
        toast.success(t('profile.notifications.subscriptions.updateSuccess'));
      } else {
        await createSubscription(payload);
        toast.success(t('profile.notifications.subscriptions.createSuccess'));
      }
      onSuccess?.();
      onOpenChange(false);
    } catch {
      toast.error(t('profile.notifications.subscriptions.saveError'));
    }
  };

  const isPending = isCreating || isUpdating;

  const budgetField = (id: string, label: string, val: string, set: (v: string) => void) => (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          inputMode="numeric"
          value={val}
          onChange={(e) => set(e.target.value.replace(/\D/g, ''))}
          placeholder="0"
          className="pr-12"
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-v2-muted">
          {t('profile.notifications.subscriptions.currency')}
        </span>
      </div>
    </div>
  );

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent className="max-w-xl">
        <ModalHeader>
          <ModalTitle>
            {isEdit
              ? t('profile.notifications.subscriptions.editTitle')
              : t('profile.notifications.subscriptions.createTitle')}
          </ModalTitle>
          <ModalDescription>{t('profile.notifications.subscriptions.modalHint')}</ModalDescription>
        </ModalHeader>

        <ModalBody className="space-y-6 pt-6">
          <section className="space-y-2">
            <h3 className="text-base font-[550] text-v2-ink">
              {t('profile.notifications.subscriptions.categories')}
            </h3>
            <CategoryChipsSelect value={categories} onChange={setCategories} />
          </section>

          <section className="space-y-4">
            <h3 className="text-base font-[550] text-v2-ink">
              {t('profile.notifications.subscriptions.filters')}
            </h3>
            <div className="space-y-1.5">
              <Label htmlFor="subscription-location" className="text-sm">
                {t('profile.edit.locationLabel')}
              </Label>
              <CityCombobox
                id="subscription-location"
                value={location || null}
                onValueChange={(city) => setLocation(city ?? '')}
                placeholder={t('profile.notifications.subscriptions.anyCity')}
                searchPlaceholder={t('profile.edit.locationSearch')}
                searchingLabel={t('profile.edit.locationSearching')}
                notFoundLabel={t('profile.edit.locationNotFound')}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {budgetField(
                'budget-min',
                t('profile.notifications.subscriptions.budgetMin'),
                budgetMin,
                setBudgetMin,
              )}
              {budgetField(
                'budget-max',
                t('profile.notifications.subscriptions.budgetMax'),
                budgetMax,
                setBudgetMax,
              )}
            </div>
          </section>

          <section className="space-y-3 rounded-v2-xl bg-v2-surface-subtle p-4">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="subscription-enabled" className="min-w-0 cursor-pointer">
                <span className="block text-base font-[550] text-v2-ink">
                  {t('profile.notifications.subscriptions.enabled')}
                </span>
                <span className="block text-sm text-v2-muted">
                  {t('profile.notifications.subscriptions.enabledHint')}
                </span>
              </label>
              <Switch
                id="subscription-enabled"
                checked={enabled}
                onCheckedChange={handleEnabledChange}
              />
            </div>
            {enabled && (
              <NotificationChannelsSelect
                value={channels}
                onChange={setChannels}
                telegramLinked={telegramLinked}
              />
            )}
          </section>
        </ModalBody>

        <ModalFooter className="py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="button" onClick={handleSubmit} loading={isPending}>
            {isEdit
              ? t('profile.edit.submit')
              : t('profile.notifications.subscriptions.createSubmit')}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
