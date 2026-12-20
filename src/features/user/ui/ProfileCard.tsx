'use client';

import { Check, ChevronRight, ShoppingCart, Store } from 'lucide-react';
import { useLingui } from '@lingui/react';
import type { IProfile, ProfileType } from '@/entities/user';
import { cn } from '@/lib/utils';

const PROFILE_TYPE_ICONS: Record<ProfileType, typeof ShoppingCart> = {
  buyer: ShoppingCart,
  seller: Store,
};

interface ProfileCardProps {
  profile: IProfile;
  isActive: boolean;
  onSelect: () => void;
  labels: Record<ProfileType, string>;
}

/** Картка профілю: тип і роль крупно, показники окремими клітинками, поточний — з галочкою. */
export function ProfileCard({ profile, isActive, onSelect, labels }: ProfileCardProps) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  const Icon = PROFILE_TYPE_ICONS[profile.type];
  const label = labels[profile.type];
  const displayName = [profile.name, profile.lastName].filter(Boolean).join(' ') || label;
  const stats = [
    { label: t('profile.profiles.statRating'), value: profile.rating ?? 0 },
    { label: t('profile.profiles.statXp'), value: profile.xp ?? 0 },
    { label: t('profile.profiles.statDeals'), value: profile.completedDeals ?? 0 },
  ];

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isActive || undefined}
      className={cn(
        'group flex w-full min-w-0 flex-col gap-4 rounded-v2-xl border p-4 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-v2-primary focus-visible:ring-offset-2',
        isActive
          ? 'cursor-default border-v2-primary bg-v2-info-bg ring-1 ring-v2-primary'
          : 'border-v2-border hover:border-v2-primary hover:bg-v2-hover',
      )}
    >
      <div className="flex w-full items-center gap-3">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-full',
            isActive ? 'bg-v2-primary text-v2-on-primary' : 'bg-v2-avatar-blue text-v2-primary',
          )}
        >
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-[550] leading-snug text-v2-ink">{label}</span>
          <span className="block truncate text-sm text-v2-muted">{displayName}</span>
        </span>
        {isActive ? (
          <span className="flex shrink-0 items-center gap-1 rounded-v2-pill bg-v2-primary px-2.5 py-1 text-xs font-[550] text-v2-on-primary">
            <Check className="size-3.5" />
            {t('profile.profiles.currentBadge')}
          </span>
        ) : (
          <span className="flex shrink-0 items-center gap-0.5 text-sm font-[550] text-v2-link">
            {t('profile.profiles.switchTo')}
            <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        )}
      </div>

      <dl className="grid w-full grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={cn(
              'flex flex-col-reverse rounded-v2-lg px-2 py-2 text-center',
              isActive ? 'bg-v2-surface' : 'bg-v2-surface-subtle',
            )}
          >
            <dt className="text-xs text-v2-muted">{stat.label}</dt>
            <dd className="text-base font-[550] tabular-nums text-v2-ink">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </button>
  );
}
