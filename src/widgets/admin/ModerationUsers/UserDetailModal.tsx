'use client';

import { useLingui } from '@lingui/react';
import { useAdminUser } from '@/entities/admin';
import { BlockUserActions, PermissionGate } from '@/features/admin';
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

/** Картка користувача: профілі, блокування, активність. */
export function UserDetailModal({
  userId,
  onClose,
}: {
  userId: string | null;
  onClose: () => void;
}) {
  const { i18n } = useLingui();
  const t = (id: string, v?: Record<string, string | number>) => i18n._(id, v);
  const locale = i18n.locale;
  const { data: user, isLoading, isError } = useAdminUser(userId);

  return (
    <Modal open={Boolean(userId)} onOpenChange={(open) => !open && onClose()}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>{user?.name || user?.email || t('admin.users.detail.title')}</ModalTitle>
          <ModalDescription>{user?.email}</ModalDescription>
        </ModalHeader>
        <ModalBody className="space-y-6">
          {isLoading && <LoadingState variant="inline" />}
          {isError && <p className="text-v2-danger">{t('admin.error.generic')}</p>}
          {user && (
            <>
              {user.status === 'blocked' && (
                <div className="rounded-v2-lg border border-v2-border bg-v2-surface-subtle p-4 text-sm">
                  <p className="font-semibold text-v2-danger">
                    {user.blockedUntil
                      ? t('admin.users.blockedUntil', {
                          date: formatDateTime(user.blockedUntil, locale),
                        })
                      : t('admin.users.blockedForever')}
                  </p>
                  {user.blockReason && <p className="mt-1 text-v2-ink">{user.blockReason}</p>}
                </div>
              )}
              <dl className="grid gap-4 sm:grid-cols-3">
                <DetailField label={t('admin.users.detail.registered')}>
                  {formatDateTime(user.createdAt, locale)}
                </DetailField>
                <DetailField label={t('admin.users.detail.requests')}>
                  {user.stats.requests}
                </DetailField>
                <DetailField label={t('admin.users.detail.proposals')}>
                  {user.stats.proposals}
                </DetailField>
                <DetailField label={t('admin.users.table.reports')}>{user.reports}</DetailField>
              </dl>

              <div className="space-y-2">
                <p className="text-sm font-semibold">{t('admin.users.detail.profiles')}</p>
                <ul className="space-y-2">
                  {user.profiles.map((p) => (
                    <li
                      key={p.id}
                      className="flex flex-wrap items-center gap-2 rounded-v2-lg border border-v2-border px-3 py-2 text-sm"
                    >
                      <Badge tone={p.type === 'seller' ? 'info' : 'neutral'}>
                        {t(`admin.users.profile.${p.type}`)}
                      </Badge>
                      <span className="font-medium">{p.name || '—'}</span>
                      <span className="text-v2-muted">
                        ★ {p.rating.toFixed(1)} ·{' '}
                        {t('admin.users.detail.deals', { count: p.completedDeals })}
                      </span>
                      {p.blocked && <Badge tone="danger">{t('admin.users.status.blocked')}</Badge>}
                    </li>
                  ))}
                </ul>
              </div>

              {user.recentRequests.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold">{t('admin.users.detail.recentRequests')}</p>
                  <ul className="space-y-1 text-sm">
                    {user.recentRequests.map((r) => (
                      <li key={r.id} className="flex justify-between gap-3">
                        <Link
                          href={`/request/${r.id}`}
                          target="_blank"
                          className="truncate text-v2-link hover:underline"
                        >
                          {r.title}
                        </Link>
                        <span className="shrink-0 text-v2-muted">
                          {t(`admin.requests.status.${r.status}`)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {user.recentProposals.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold">{t('admin.users.detail.recentProposals')}</p>
                  <ul className="space-y-1 text-sm">
                    {user.recentProposals.map((p) => (
                      <li key={p.id} className="flex justify-between gap-3">
                        <Link
                          href={`/admin/moderation/proposals?q=${p.id}`}
                          className="truncate text-v2-link hover:underline"
                        >
                          {p.title}
                        </Link>
                        <span className="shrink-0 text-v2-muted">
                          {p.hidden
                            ? t('admin.proposals.hiddenBadge')
                            : t(`admin.proposals.status.${p.status}`)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </ModalBody>
        {user && (
          <ModalFooter>
            <PermissionGate permission="users.block">
              <BlockUserActions
                accountId={user.id}
                userName={user.name || user.email}
                status={user.status}
                withLabel
              />
            </PermissionGate>
          </ModalFooter>
        )}
      </ModalContent>
    </Modal>
  );
}
