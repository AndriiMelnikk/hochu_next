'use client';

import { useParams } from 'next/navigation';
import { useLingui } from '@lingui/react';
import { useMe } from '@/entities/user';
import { useRequest } from '@/entities/request';
import { isNotFoundError } from '@/shared/seo/indexability';
import { ErrorState, PageSkeleton } from '@/ui-v2';
import NotFoundPage from '../../not-found';
import RequestDetailContent from './RequestDetailContent';

/**
 * Сервер рендерить сторінку без токена (він у localStorage), тому запит на модерації
 * чи відхилений для нього завжди 404. Тут перепитуємо API від імені користувача:
 * автор побачить свій запит, решта — звичайну 404 (бекенд віддає такі запити лише автору).
 */
export default function RequestNotFound() {
  const { i18n } = useLingui();
  const { id } = useParams<{ id: string }>();
  // Спершу useMe: прострочений токен дає там 401 і оновлюється. Сам GET /requests/:id
  // з простроченим токеном відповідає 404, як гостю.
  const { data: user, isPending: isUserPending } = useMe();
  const {
    data: request,
    error,
    isPending,
    isFetching,
    refetch,
  } = useRequest(id, {
    enabled: !!user,
    retry: (failureCount, err) => !isNotFoundError(err) && failureCount < 1,
  });

  if (request) return <RequestDetailContent id={id} />;
  if (isUserPending || (user && isPending)) return <PageSkeleton className="ui-v2" />;
  if (user && error && !isNotFoundError(error)) {
    return (
      <ErrorState
        className="min-h-[50vh]"
        retry={{
          label: i18n._('common.error.retry'),
          onClick: () => void refetch(),
          loading: isFetching,
        }}
      />
    );
  }
  return <NotFoundPage />;
}
