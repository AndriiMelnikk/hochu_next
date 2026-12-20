'use client';

import { useLingui } from '@lingui/react';
import {
  ALL_NOTIFICATION_CHANNELS,
  NotificationChannel,
  toggleNotificationChannel,
} from '@/entities/notification';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/ui-v2';

interface NotificationChannelsSelectProps {
  value: NotificationChannel[];
  onChange: (channels: NotificationChannel[]) => void;
  disabled?: boolean;
  telegramLinked?: boolean;
  className?: string;
}

export const NotificationChannelsSelect = ({
  value,
  onChange,
  disabled,
  telegramLinked = false,
  className,
}: NotificationChannelsSelectProps) => {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-sm text-v2-muted">{t('profile.notifications.channels.label')}</p>
      <div className="flex flex-wrap gap-2">
        {ALL_NOTIFICATION_CHANNELS.map((channel) => {
          const isTelegram = channel === NotificationChannel.TELEGRAM;
          const channelDisabled = disabled || (isTelegram && !telegramLinked);
          const checked = value.includes(channel);
          const id = `notification-channel-${channel}`;

          return (
            <label
              key={channel}
              htmlFor={id}
              title={
                isTelegram && !telegramLinked
                  ? t('profile.notifications.telegram.connectRequired')
                  : undefined
              }
              className={cn(
                'inline-flex h-10 items-center gap-2 rounded-v2-pill border px-3.5 text-sm font-[500] transition-colors',
                checked
                  ? 'border-v2-primary bg-v2-info-bg text-v2-ink'
                  : 'border-v2-border bg-v2-surface text-v2-ink',
                channelDisabled
                  ? 'cursor-not-allowed text-v2-muted opacity-60'
                  : 'cursor-pointer hover:border-v2-primary',
              )}
            >
              <Checkbox
                id={id}
                checked={checked}
                disabled={channelDisabled}
                className="size-4"
                onCheckedChange={(next) =>
                  onChange(
                    toggleNotificationChannel(value, channel, next === true, {
                      telegramLinked,
                    }),
                  )
                }
              />
              {t(`profile.notifications.channels.${channel}`)}
            </label>
          );
        })}
      </div>
      {!telegramLinked && (
        <p className="text-xs text-v2-muted">
          {t('profile.notifications.telegram.connectInSettings')}
        </p>
      )}
    </div>
  );
};
