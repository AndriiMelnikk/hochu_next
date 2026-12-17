'use client';

import type { ReactNode } from 'react';
import { useLingui } from '@lingui/react';
import { Button, ErrorState, Pagination } from '@/ui-v2';

/** Спільні стани списку адмінки: помилка, завантаження, порожньо, таблиця з пагінацією. */
export function ListState({
  isError,
  isLoading,
  isFetching,
  isEmpty,
  emptyText,
  onRetry,
  page,
  totalPages,
  onPageChange,
  children,
}: {
  isError: boolean;
  isLoading: boolean;
  isFetching: boolean;
  isEmpty: boolean;
  emptyText: string;
  onRetry: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  children: ReactNode;
}) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3">
        <ErrorState message={t('admin.error.generic')} />
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t('admin.error.retry')}
        </Button>
      </div>
    );
  }
  if (isLoading)
    return <p className="py-12 text-center text-v2-muted">{t('admin.requests.loading')}</p>;
  if (isEmpty) {
    return (
      <div className="flex flex-col items-center py-12 text-center">
        <p className="text-base font-semibold">{t('admin.empty.title')}</p>
        <p className="mt-2 max-w-sm text-sm text-v2-muted">{emptyText}</p>
      </div>
    );
  }
  return (
    <div className={isFetching ? 'opacity-70 transition-opacity' : undefined}>
      {children}
      {totalPages > 1 && (
        <Pagination
          className="mt-4"
          currentPage={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}

export function DetailField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-v2-muted">{label}</dt>
      <dd className="mt-0.5 text-base break-words text-v2-ink">{children}</dd>
    </div>
  );
}
