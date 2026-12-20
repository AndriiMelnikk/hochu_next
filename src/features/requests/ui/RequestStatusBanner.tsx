'use client';

import { ArrowRight, Ban, CheckCircle2, Clock, Handshake, ShieldAlert } from 'lucide-react';
import { useLingui } from '@lingui/react';
import type { LucideIcon } from 'lucide-react';

import { RequestStatus } from '@/entities/request';
import { cn } from '@/lib/utils';
import Link from '@/shared/ui/link';

type BannerStatus = Exclude<RequestStatus, RequestStatus.ACTIVE>;

const STYLES: Record<BannerStatus, { icon: LucideIcon; box: string; badge: string }> = {
  [RequestStatus.COMPLETED]: {
    icon: CheckCircle2,
    box: 'border-[color-mix(in_srgb,var(--v2-success)_35%,white)] bg-[color-mix(in_srgb,var(--v2-success)_7%,white)]',
    badge: 'bg-v2-success text-white',
  },
  [RequestStatus.CLOSED]: {
    icon: Handshake,
    box: 'border-[color-mix(in_srgb,var(--v2-primary)_30%,white)] bg-v2-info-bg',
    badge: 'bg-v2-primary text-v2-on-primary',
  },
  [RequestStatus.CANCELLED]: {
    icon: Ban,
    box: 'border-v2-border bg-v2-surface-subtle',
    badge: 'bg-v2-secondary text-white',
  },
  [RequestStatus.PENDING]: {
    icon: Clock,
    box: 'border-[color-mix(in_srgb,var(--v2-warning)_50%,white)] bg-[color-mix(in_srgb,var(--v2-warning)_12%,white)]',
    badge: 'bg-v2-ink text-white',
  },
  [RequestStatus.REJECTED]: {
    icon: ShieldAlert,
    box: 'border-[color-mix(in_srgb,var(--v2-danger)_30%,white)] bg-[color-mix(in_srgb,var(--v2-danger)_6%,white)]',
    badge: 'bg-v2-danger text-white',
  },
};

interface RequestStatusBannerProps {
  status: RequestStatus;
  isOwner: boolean;
  /** Куди вести продавця далі: сторінка категорії з активними запитами. */
  similarHref?: string;
  className?: string;
}

/**
 * Головне повідомлення неактивного запиту: показується першим на сторінці,
 * щоб одразу було видно, що пропозицію подати не можна і чому.
 */
export function RequestStatusBanner({
  status,
  isOwner,
  similarHref,
  className,
}: RequestStatusBannerProps) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);

  if (status === RequestStatus.ACTIVE) return null;
  // Власник бачить модерацію в картці запиту (з причиною відхилення)
  if (isOwner && (status === RequestStatus.PENDING || status === RequestStatus.REJECTED)) {
    return null;
  }

  const style = STYLES[status as BannerStatus];
  if (!style) return null;
  const Icon = style.icon;
  const who = isOwner ? 'owner' : 'visitor';
  const showSimilar = !isOwner && !!similarHref;

  return (
    <section
      role="status"
      className={cn(
        'ui-v2 flex flex-col gap-4 rounded-v2-2xl border p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-6',
        style.box,
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-12 shrink-0 items-center justify-center rounded-full',
          style.badge,
        )}
      >
        <Icon className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-[550] leading-snug text-v2-ink sm:text-xl">
          {t(`request.statusBanner.${status}.title`)}
        </h2>
        <p className="mt-1 text-sm leading-snug text-v2-muted sm:text-base">
          {t(`request.statusBanner.${status}.${who}`)}
        </p>
      </div>
      {showSimilar && (
        <Link
          href={similarHref}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-v2-pill bg-v2-primary px-5 text-sm font-[550] text-v2-on-primary transition-colors hover:bg-v2-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-v2-primary focus-visible:ring-offset-2"
        >
          {t('request.statusBanner.similar')}
          <ArrowRight className="size-4" />
        </Link>
      )}
    </section>
  );
}
