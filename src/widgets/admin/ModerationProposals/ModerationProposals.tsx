'use client';

import { useState } from 'react';
import { Eye } from 'lucide-react';
import { useLingui } from '@lingui/react';
import { useAdminProposals, type ProposalVisibilityFilter } from '@/entities/admin';
import {
  Badge,
  Button,
  Heading,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/ui-v2';
import { formatDateTime } from '../ModerationRequests/formatDateTime';
import { ListState } from '../shared/ListState';
import { usePagedSearch } from '../shared/usePagedSearch';
import { ProposalActions } from './ProposalActions';
import { ProposalDetailModal } from './ProposalDetailModal';
import { formatMoney } from '@/lib/format';

const PAGE_SIZE = 20;
const TABS: ProposalVisibilityFilter[] = ['visible', 'hidden', 'all'];

export function ModerationProposals() {
  const { i18n } = useLingui();
  const t = (id: string, v?: Record<string, string | number>) => i18n._(id, v);
  const locale = i18n.locale;
  const [status, setStatus] = useState<ProposalVisibilityFilter>('visible');
  const [detailId, setDetailId] = useState<string | null>(null);
  const { page, setPage, searchInput, changeSearch, q } = usePagedSearch();
  const { data, isLoading, isError, isFetching, refetch } = useAdminProposals({
    status,
    q,
    page,
    pageSize: PAGE_SIZE,
  });
  const items = data?.results ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / PAGE_SIZE));
  const price = (value: number) => formatMoney(value, locale);

  const tabLabel = (tab: ProposalVisibilityFilter) => {
    const base = t(`admin.proposals.tab.${tab}`);
    if (!data) return base;
    const n = tab === 'all' ? data.counts.visible + data.counts.hidden : data.counts[tab];
    return `${base} (${n})`;
  };

  return (
    <section className="space-y-6">
      <header>
        <Heading level="title" as="h1">
          {t('admin.proposals.title')}
        </Heading>
        <p className="mt-1 text-v2-muted">{t('admin.proposals.description')}</p>
      </header>
      <div className="space-y-4">
        <Tabs
          value={status}
          onValueChange={(v) => {
            setStatus(v as ProposalVisibilityFilter);
            setPage(1);
          }}
        >
          <TabsList className="overflow-x-auto">
            {TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {tabLabel(tab)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Input
          search
          value={searchInput}
          onChange={(e) => changeSearch(e.target.value)}
          placeholder={t('admin.proposals.searchPlaceholder')}
        />
        <ListState
          isError={isError}
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={items.length === 0}
          emptyText={t('admin.empty.proposals')}
          onRetry={() => void refetch()}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('admin.proposals.table.proposal')}</TableHead>
                <TableHead>{t('admin.proposals.table.author')}</TableHead>
                <TableHead>{t('admin.proposals.table.price')}</TableHead>
                <TableHead>{t('admin.proposals.table.status')}</TableHead>
                <TableHead>{t('admin.proposals.table.date')}</TableHead>
                <TableHead>{t('admin.proposals.table.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="max-w-[320px]">
                    <button
                      type="button"
                      className="block truncate text-left font-medium hover:underline"
                      onClick={() => setDetailId(p.id)}
                    >
                      {p.title}
                    </button>
                    <span className="block truncate text-sm text-v2-muted">
                      {p.request?.title ?? '—'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span>{p.seller?.name || '—'}</span>
                    <span className="block text-sm text-v2-muted">{p.seller?.email}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">{price(p.price)}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <Badge>{t(`admin.proposals.status.${p.status}`)}</Badge>
                      {p.hidden && <Badge tone="danger">{t('admin.proposals.hiddenBadge')}</Badge>}
                      {p.reportsCount > 0 && (
                        <Badge tone="warning">
                          {t('admin.proposals.reportsBadge', { count: p.reportsCount })}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDateTime(p.createdAt, locale)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        shape="circle"
                        aria-label={t('admin.actions.view')}
                        onClick={() => setDetailId(p.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <ProposalActions proposal={p} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListState>
      </div>
      <ProposalDetailModal proposalId={detailId} onClose={() => setDetailId(null)} />
    </section>
  );
}
