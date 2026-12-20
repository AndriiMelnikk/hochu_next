import { useMemo, useEffect, useState } from 'react';
import { useLingui } from '@lingui/react';
import { FileText, Inbox } from 'lucide-react';
import { routes } from '@/app/router/routes';
import { cn } from '@/lib/utils';
import Link from '@/shared/ui/link';
import { REQUEST_STATUS_LABELS, useRequests, useRequestsByProposals } from '@/entities/request';
import { useCategories } from '@/entities/category';
import { useDebounce, useQueryPagination } from '@shared/hooks';
import { RequestStatus } from '@/entities/request/types/Request';
import { RequestCard } from '@/features/requests';
import { useAuth, useAuthStore } from '@/entities/auth';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  CascadingSelect,
  type CascadingSelectItem,
} from '@/ui-v2';

interface UserRequestsListProps {
  userId: string;
  userType: 'buyer' | 'seller';
}

export default function UserRequestsList({ userId, userType }: UserRequestsListProps) {
  const { i18n } = useLingui();
  const t = (id: string, values?: Record<string, string | number>) => i18n._(id, values);

  const paginationOptions = useMemo(() => ({}), []);
  const { page, pageSize, setPage, filters, setFilter } = useQueryPagination<{
    category: string;
    search: string;
    status: string;
  }>(paginationOptions);

  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [prevFiltersSearch, setPrevFiltersSearch] = useState(filters.search);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  if (filters.search !== prevFiltersSearch) {
    setPrevFiltersSearch(filters.search);
    if ((filters.search || '') !== debouncedSearchQuery) {
      setSearchQuery(filters.search || '');
    }
  }

  useEffect(() => {
    if ((filters.search || '') !== debouncedSearchQuery) {
      setFilter('search', debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, setFilter, filters.search]);

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useCategories();

  const cascadingCategories = useMemo<CascadingSelectItem[]>(() => {
    return categories.map((cat) => ({
      id: cat._id,
      name: cat.title,
      parentId: cat.parentId || null,
    }));
  }, [categories]);

  const listParams = useMemo(
    () => ({
      page,
      pageSize,
      category: filters.category || undefined,
      search: filters.search || undefined,
      status: filters.status || undefined,
    }),
    [page, pageSize, filters.category, filters.search, filters.status],
  );
  const isSeller = userType === 'seller';
  // Обидва хуки викликаємо завжди (правила хуків), працює лише потрібний
  const buyerQuery = useRequests({ ...listParams, buyerId: userId }, { enabled: !isSeller });
  const sellerQuery = useRequestsByProposals(userId, listParams, { enabled: isSeller });
  const {
    data: requests,
    isPending: isRequestsLoading,
    isError: requestsError,
    isPlaceholderData,
  } = isSeller ? sellerQuery : buyerQuery;

  const requestResults = requests?.results || [];
  const totalCount = requests?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasFilters = Boolean(filters.category || filters.search || filters.status);
  const isBuyer = userType === 'buyer';

  // Порожньо й без фільтрів — замість панелі фільтрів одразу підказка, що робити далі
  if (!isRequestsLoading && !requestsError && totalCount === 0 && !hasFilters) {
    return (
      <EmptyState
        icon={isBuyer ? <FileText /> : <Inbox />}
        title={t(isBuyer ? 'request.mine.emptyTitle' : 'request.mine.emptyTitleSeller')}
        action={
          <Button asChild>
            <Link href={isBuyer ? routes.CREATE : routes.REQUEST}>
              {t(isBuyer ? 'common.nav.createRequest' : 'common.nav.viewRequests')}
            </Link>
          </Button>
        }
        className="rounded-v2-2xl border border-dashed border-v2-border"
      >
        {t(isBuyer ? 'request.mine.emptyHint' : 'request.mine.emptyHintSeller')}
      </EmptyState>
    );
  }

  return (
    <>
      {/* Пошук і фільтри — один рядок без окремої картки */}
      <div className="mb-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {/* Search Bar */}
          <div className="grid gap-4">
            <Input
              search
              aria-label={t('request.list.searchPlaceholder')}
              placeholder={t('request.list.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category Tags */}
          <div className="grid gap-4">
            <CascadingSelect
              items={cascadingCategories}
              value={filters.category || ''}
              onValueChange={(id) => setFilter('category', id || '')}
              placeholder={
                isCategoriesLoading
                  ? t('request.create.categoriesLoading')
                  : t('request.create.categoryPlaceholder')
              }
              disabled={isCategoriesLoading || isCategoriesError}
              emptyLabel={
                isCategoriesError
                  ? t('request.create.categoriesError')
                  : t('request.create.categoriesEmpty')
              }
              clearable
            />
          </div>

          {/* Status Filter */}
          <div className="grid gap-4">
            <Select
              value={filters.status || 'all'}
              onValueChange={(value) => setFilter('status', value === 'all' ? '' : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('request.mine.allStatuses')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('request.mine.allStatuses')}</SelectItem>
                {Object.values(RequestStatus).map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(REQUEST_STATUS_LABELS[status as keyof typeof REQUEST_STATUS_LABELS])}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <p className="text-v2-muted">
          {isRequestsLoading ? (
            <LoadingState variant="inline" />
          ) : requestsError ? (
            <ErrorState variant="inline" message={t('request.list.loadingError')} />
          ) : (
            <>
              {t(isBuyer ? 'request.mine.count' : 'request.mine.countSeller', {
                count: totalCount,
              })}
            </>
          )}
        </p>
      </div>

      {/* Requests Grid */}
      {isRequestsLoading ? (
        <LoadingState variant="block" />
      ) : requestsError ? (
        <ErrorState variant="block" message={t('request.list.requestsError')} />
      ) : (
        // Поки вантажиться інша сторінка чи фільтр, лишаємо поточні дані, але приглушуємо
        <div className={cn('mb-8', isPlaceholderData && 'opacity-70 transition-opacity')}>
          {requestResults.length === 0 && (
            <EmptyState title={t('request.list.emptyTitle')}>
              {t('request.list.emptyHint')}
            </EmptyState>
          )}
          {requestResults.map((request) => (
            <RequestCard
              key={request._id.toString()}
              request={request}
              categoryName={request.category?.name}
              status={request.status as RequestStatus}
              variant="row"
            />
          ))}
        </div>
      )}

      {!isRequestsLoading && !requestsError && totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          className="mt-8"
        />
      )}
    </>
  );
}
