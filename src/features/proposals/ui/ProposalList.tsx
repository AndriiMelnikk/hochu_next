'use client';

import { useLingui } from '@lingui/react';
import { ProposalItem } from './ProposalItem';
import { useProposals, type IProposalWithSeller, ProposalStatus } from '@/entities/proposal';
import { useQueryPagination } from '@shared/hooks';
import { EmptyState, ErrorState, LoadingState, Pagination } from '@/ui-v2';
import { useMemo } from 'react';
import { RequestStatus } from '@/entities/request';

interface ProposalListProps {
  requestId: string;
  onImageClick: (images: string[], index: number) => void;
  isOwner: boolean;
  currentUserId?: string;
  onProposalSuccess?: () => void;
  buyerId?: string;
  status?: ProposalStatus;
  type?: 'pending' | 'rejected';
  requestStatus?: RequestStatus;
  /** Лічильник із запиту: якщо 0 — не вантажимо список, одразу порожній стан. */
  knownCount?: number;
}

export const ProposalList = ({
  requestId,
  onImageClick,
  isOwner,
  currentUserId,
  onProposalSuccess,
  buyerId,
  status,
  type,
  requestStatus,
  knownCount,
}: ProposalListProps) => {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);

  const paginationOptions = useMemo(() => ({ pageSize: 100 }), []);
  const { page, pageSize, setPage } = useQueryPagination<Record<string, never>>(paginationOptions);

  // Прийнята пропозиція показується у вкладці «Активні» лише для закритого запиту,
  // тож для активного запиту (або вкладки відхилених) нуль у лічильнику = порожній список.
  const knownEmpty =
    knownCount === 0 &&
    (status === ProposalStatus.REJECTED || requestStatus === RequestStatus.ACTIVE);

  const { data, isLoading, isError, isRefetching, refetch } = useProposals(
    requestId,
    { page, pageSize, status },
    { enabled: !knownEmpty },
  );

  if (knownEmpty) {
    return <EmptyState className="py-8">{t('request.detail.proposalsEmpty')}</EmptyState>;
  }

  if (isLoading) {
    return <LoadingState className="min-h-[30vh]" />;
  }

  if (isError) {
    return (
      <ErrorState
        className="py-8"
        message={t('request.detail.proposalsLoadError')}
        retry={{
          label: t('common.error.retry'),
          onClick: () => void refetch(),
          loading: isRefetching,
        }}
      />
    );
  }

  const proposals = data?.results ?? [];

  const acceptedProposal =
    status != null
      ? undefined
      : proposals.find(
          (proposal) =>
            proposal.status === ProposalStatus.ACCEPTED ||
            proposal.status === ProposalStatus.COMPLETED,
        );

  const visibleProposals =
    status === ProposalStatus.REJECTED
      ? proposals
      : proposals.filter((proposal) => proposal.status === ProposalStatus.PENDING);

  const totalCount =
    status === ProposalStatus.REJECTED
      ? (data?.count ?? visibleProposals.length)
      : visibleProposals.length;

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!acceptedProposal && visibleProposals.length === 0) {
    return <EmptyState className="py-8">{t('request.detail.proposalsEmpty')}</EmptyState>;
  }

  return (
    <div className="space-y-4">
      {acceptedProposal && status !== ProposalStatus.REJECTED && (
        <ProposalItem
          key={acceptedProposal._id}
          proposal={acceptedProposal as IProposalWithSeller}
          onImageClick={onImageClick}
          isOwner={isOwner}
          isProposalOwner={currentUserId != null && acceptedProposal.sellerId === currentUserId}
          onProposalSuccess={onProposalSuccess}
          buyerId={buyerId}
          requestStatus={requestStatus}
          isSelected
        />
      )}
      {visibleProposals.map((proposal) => (
        <ProposalItem
          key={proposal._id}
          proposal={proposal as IProposalWithSeller}
          onImageClick={onImageClick}
          isOwner={isOwner}
          isProposalOwner={currentUserId != null && proposal.sellerId === currentUserId}
          onProposalSuccess={onProposalSuccess}
          buyerId={buyerId}
          type={type}
          requestStatus={requestStatus}
        />
      ))}
      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          className="mt-6"
        />
      )}
    </div>
  );
};
