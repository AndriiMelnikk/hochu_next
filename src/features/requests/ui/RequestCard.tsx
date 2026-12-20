'use client';

import Image from 'next/image';
import { formatDate, formatRelativeDate } from '@/lib/format';
import Link from '@/shared/ui/link';
import { Badge } from '@/ui-v2';
import { Clock, MapPin, ShieldCheck } from 'lucide-react';
import { routes } from '@/app/router/routes';
import { IRequest, REQUEST_STATUS_LABELS, REQUEST_URGENCY, RequestStatus } from '@entities/request';
import { formatBudget } from '../utils/formatBudget';
import { useLingui } from '@lingui/react';

interface RequestCardProps {
  request: IRequest;
  categoryName?: string;
  status?: RequestStatus;
  /** `row` — рядок списку як у Upwork (пошук), `card` — плитка. */
  variant?: 'card' | 'row';
}

export const RequestCard = ({
  request,
  categoryName,
  status,
  variant = 'card',
}: RequestCardProps) => {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);

  const budget = formatBudget(request, t, i18n.locale);
  const isUrgent = request.urgency === REQUEST_URGENCY.URGENT;
  const isVerified = !!request.buyerId?.isVerified;

  const statusTone = {
    pending: 'warning',
    active: 'success',
    closed: 'neutral',
    completed: 'success',
    cancelled: 'danger',
    rejected: 'danger',
  } as const;

  // Відносна дата швидше читається в списку; точна — у підказці й dateTime
  const postedAt = formatRelativeDate(request.createdAt, i18n.locale);
  const photos = request.images ?? [];

  // Однаковий порядок у плитці й рядку: бейджі → заголовок → бюджет і місто → опис → дата й пропозиції.
  const badges = (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <Badge tone="info" className="max-w-full truncate">
        {categoryName || request.category?.name}
      </Badge>
      {isUrgent && <Badge tone="warning">{t('request.card.urgent')}</Badge>}
      {status && (
        <Badge tone={statusTone[request.status as keyof typeof statusTone] ?? 'neutral'}>
          {t(REQUEST_STATUS_LABELS[request.status as keyof typeof REQUEST_STATUS_LABELS])}
        </Badge>
      )}
    </div>
  );

  const title = (
    <h3 className="break-words text-lg font-[550] leading-6 text-v2-ink [overflow-wrap:anywhere] group-hover:text-v2-primary group-hover:underline underline-offset-4">
      {request.title}
    </h3>
  );

  const budgetLine = (
    <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="font-semibold tabular-nums text-v2-ink">{budget}</span>
      {request.location && (
        <span className="flex min-w-0 items-center text-v2-muted">
          <MapPin className="mr-1 size-4 shrink-0" aria-hidden />
          <span className="min-w-0 truncate" title={request.location}>
            {request.location}
          </span>
        </span>
      )}
    </p>
  );

  const footer = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-v2-muted">
      <time
        dateTime={request.createdAt}
        title={formatDate(request.createdAt, i18n.locale)}
        // «сьогодні/вчора» на межі доби може розійтися між сервером і клієнтом
        suppressHydrationWarning
        className="inline-flex items-center tabular-nums"
      >
        <Clock className="mr-1 size-3.5" aria-hidden />
        {postedAt}
      </time>
      {request.proposalsCount > 0 ? (
        <span className="tabular-nums">
          {t('request.card.proposals', { count: request.proposalsCount })}
        </span>
      ) : (
        <span className="font-semibold text-v2-primary">{t('request.card.noProposals')}</span>
      )}
      {isVerified && (
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="size-3.5 text-v2-primary" aria-hidden />
          {t('request.card.verified')}
        </span>
      )}
    </div>
  );

  if (variant === 'row') {
    return (
      <Link
        href={routes.REQUEST_ID(request._id.toString())}
        className="group block border-b border-v2-border px-4 py-4 outline-none transition-colors duration-150 ease-v2-out first:border-t md:py-5 hover:bg-v2-hover focus-visible:bg-v2-hover active:bg-v2-hover"
        prefetch={false}
      >
        <article className="ui-v2 flex items-start gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            {badges}
            {title}
            {budgetLine}
            <p className="line-clamp-2 text-sm leading-5 text-v2-muted">{request.description}</p>
            {footer}
          </div>
          {/* Мініатюра лише коли є фото — без сірих заглушок у кожному рядку */}
          {photos.length > 0 && (
            <div className="relative size-16 shrink-0 overflow-hidden rounded-v2-lg border border-v2-border sm:size-24">
              <Image
                src={photos[0]}
                alt=""
                width={96}
                height={96}
                className="size-full object-cover"
              />
              {photos.length > 1 && (
                <span className="absolute bottom-1 right-1 rounded-v2-pill bg-v2-ink/80 px-1.5 text-xs font-semibold text-white">
                  +{photos.length - 1}
                </span>
              )}
            </div>
          )}
        </article>
      </Link>
    );
  }

  return (
    <Link
      href={routes.REQUEST_ID(request._id.toString())}
      className="group block h-full"
      prefetch={false}
    >
      <article className="ui-v2 flex h-full flex-col gap-2 rounded-v2-2xl border border-v2-border bg-v2-surface p-5 transition-[background-color,transform] duration-150 ease-v2-out group-hover:bg-v2-hover group-active:scale-[0.99] group-focus-visible:ring-2 group-focus-visible:ring-v2-primary">
        {badges}
        {title}
        {budgetLine}
        <p className="line-clamp-2 flex-1 text-sm leading-5 text-v2-muted">{request.description}</p>
        <div className="mt-2 border-t border-v2-border pt-3">{footer}</div>
      </article>
    </Link>
  );
};
