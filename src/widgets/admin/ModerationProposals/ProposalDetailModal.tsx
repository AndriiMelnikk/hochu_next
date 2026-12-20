'use client';

import { useLingui } from '@lingui/react';
import { useAdminProposal } from '@/entities/admin';
import Link from '@shared/ui/link';
import {
  Badge,
  LoadingState,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/ui-v2';
import { DetailField } from '../shared/ListState';
import { formatDateTime } from '../ModerationRequests/formatDateTime';
import { ProposalActions } from './ProposalActions';
import { formatMoney } from '@/lib/format';

export function ProposalDetailModal({
  proposalId,
  onClose,
}: {
  proposalId: string | null;
  onClose: () => void;
}) {
  const { i18n } = useLingui();
  const t = (id: string, v?: Record<string, string | number>) => i18n._(id, v);
  const locale = i18n.locale;
  const { data: p, isLoading, isError } = useAdminProposal(proposalId);
  const price = (value: number) => formatMoney(value, locale);

  return (
    <Modal open={Boolean(proposalId)} onOpenChange={(open) => !open && onClose()}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>{p?.title ?? t('admin.proposals.detail.title')}</ModalTitle>
          <ModalDescription className="sr-only">
            {t('admin.proposals.detail.title')}
          </ModalDescription>
        </ModalHeader>
        <ModalBody className="space-y-6">
          {isLoading && <LoadingState variant="inline" />}
          {isError && <p className="text-v2-danger">{t('admin.error.generic')}</p>}
          {p && (
            <>
              {p.hidden && (
                <div className="rounded-v2-lg border border-v2-border bg-v2-surface-subtle p-4 text-sm">
                  <p className="font-semibold text-v2-danger">
                    {t('admin.proposals.hiddenNotice')}
                  </p>
                  {p.moderationReason && <p className="mt-1">{p.moderationReason}</p>}
                </div>
              )}
              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailField label={t('admin.proposals.table.author')}>
                  {p.seller ? (
                    <>
                      {p.seller.name || '—'}
                      {p.seller.email && (
                        <Link
                          href={`/admin/moderation/users?q=${encodeURIComponent(p.seller.email)}`}
                          className="block text-sm text-v2-link hover:underline"
                        >
                          {p.seller.email}
                        </Link>
                      )}
                    </>
                  ) : (
                    '—'
                  )}
                </DetailField>
                <DetailField label={t('admin.proposals.table.request')}>
                  {p.request ? (
                    <Link
                      href={`/request/${p.request.id}`}
                      target="_blank"
                      className="text-v2-link hover:underline"
                    >
                      {p.request.title} ↗
                    </Link>
                  ) : (
                    '—'
                  )}
                </DetailField>
                <DetailField label={t('admin.proposals.table.price')}>{price(p.price)}</DetailField>
                <DetailField label={t('admin.proposals.table.status')}>
                  <Badge>{t(`admin.proposals.status.${p.status}`)}</Badge>
                </DetailField>
                <DetailField label={t('admin.proposals.detail.estimatedTime')}>
                  {p.estimatedTime ?? '—'}
                </DetailField>
                <DetailField label={t('admin.proposals.table.date')}>
                  {formatDateTime(p.createdAt, locale)}
                </DetailField>
              </dl>
              <div>
                <p className="mb-1 text-sm text-v2-muted">
                  {t('admin.proposals.detail.description')}
                </p>
                <p className="whitespace-pre-wrap break-words">{p.description}</p>
              </div>
              {p.images && p.images.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {p.images.slice(0, 6).map((src) => (
                    <li key={src}>
                      <a href={src} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt=""
                          className="size-20 rounded-v2-lg border border-v2-border object-cover"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <div>
                <p className="mb-2 text-sm font-semibold">{t('admin.requests.detail.history')}</p>
                {p.moderationLog && p.moderationLog.length > 0 ? (
                  <ol className="space-y-2 text-sm">
                    {[...p.moderationLog].reverse().map((entry) => (
                      <li key={`${entry.at}-${entry.action}`} className="flex flex-col">
                        <span>
                          {t(`admin.proposals.log.${entry.action}`)} · {entry.by}
                          <span className="text-v2-muted">
                            {' '}
                            · {formatDateTime(entry.at, locale)}
                          </span>
                        </span>
                        {entry.reason && <span className="text-v2-muted">{entry.reason}</span>}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-v2-muted">{t('admin.requests.detail.noHistory')}</p>
                )}
              </div>
            </>
          )}
        </ModalBody>
        {p && (
          <ModalFooter>
            <ProposalActions proposal={p} withLabel />
          </ModalFooter>
        )}
      </ModalContent>
    </Modal>
  );
}
