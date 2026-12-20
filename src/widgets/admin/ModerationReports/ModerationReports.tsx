'use client';

import { useState } from 'react';
import { CheckCircle, RotateCcw, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import {
  useAdminReports,
  useReportResolution,
  type IAdminReport,
  type ReportStatusFilter,
  type ReportTargetType,
} from '@/entities/admin';
import { PermissionGate, getAdminErrorMessage } from '@/features/admin';
import Link from '@shared/ui/link';
import {
  Badge,
  Button,
  Heading,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
import { ResolveReportDialog } from './ResolveReportDialog';

const PAGE_SIZE = 20;
const TABS: ReportStatusFilter[] = ['pending', 'resolved', 'rejected', 'all'];
const TARGETS: (ReportTargetType | 'all')[] = ['all', 'request', 'proposal', 'user'];

function targetHref(target: IAdminReport['target']): string | null {
  if (!target.exists) return null;
  if (target.type === 'request') return `/request/${target.id}`;
  if (target.type === 'proposal') return `/admin/moderation/proposals?q=${target.id}`;
  if (target.type === 'user' && target.owner?.email)
    return `/admin/moderation/users?q=${encodeURIComponent(target.owner.email)}`;
  return null;
}

export function ModerationReports() {
  const { i18n } = useLingui();
  const t = (id: string, v?: Record<string, string | number>) => i18n._(id, v);
  const locale = i18n.locale;
  const [status, setStatus] = useState<ReportStatusFilter>('pending');
  const [targetType, setTargetType] = useState<ReportTargetType | 'all'>('all');
  const [page, setPage] = useState(1);
  const [resolving, setResolving] = useState<{
    id: string;
    status: 'resolved' | 'rejected';
    title: string;
  } | null>(null);
  const { reopen } = useReportResolution();
  const { data, isLoading, isError, isFetching, refetch } = useAdminReports({
    status,
    targetType,
    page,
    pageSize: PAGE_SIZE,
  });
  const items = data?.results ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / PAGE_SIZE));

  const tabLabel = (tab: ReportStatusFilter) => {
    const base = t(`admin.reports.tab.${tab}`);
    if (!data) return base;
    const c = data.counts;
    const n = tab === 'all' ? c.pending + c.resolved + c.rejected : c[tab];
    return `${base} (${n})`;
  };

  const doReopen = async (id: string) => {
    try {
      await reopen.mutateAsync(id);
      toast.success(t('admin.reports.reopened'));
    } catch (e) {
      toast.error(getAdminErrorMessage(e, (id) => t(id)));
    }
  };

  return (
    <section className="space-y-6">
      <header>
        <Heading level="title" as="h1">
          {t('admin.reports.title')}
        </Heading>
        <p className="mt-1 text-v2-muted">{t('admin.reports.description')}</p>
      </header>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            value={status}
            onValueChange={(v) => {
              setStatus(v as ReportStatusFilter);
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
          <Select
            value={targetType}
            onValueChange={(v) => {
              setTargetType(v as ReportTargetType | 'all');
              setPage(1);
            }}
          >
            <SelectTrigger
              className="w-full sm:w-[200px]"
              aria-label={t('admin.reports.table.target')}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TARGETS.map((type) => (
                <SelectItem key={type} value={type}>
                  {t(`admin.reports.target.${type}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ListState
          isError={isError}
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={items.length === 0}
          emptyText={t(`admin.reports.empty.${status}`)}
          onRetry={() => void refetch()}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('admin.reports.table.target')}</TableHead>
                <TableHead>{t('admin.reports.table.owner')}</TableHead>
                <TableHead>{t('admin.reports.table.reason')}</TableHead>
                <TableHead>{t('admin.reports.table.reporter')}</TableHead>
                <TableHead>{t('admin.reports.table.date')}</TableHead>
                <TableHead>{t('admin.reports.table.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((report) => {
                const href = targetHref(report.target);
                const title = report.target.exists
                  ? report.target.title
                  : t('admin.reports.targetDeleted');
                return (
                  <TableRow key={report.id}>
                    <TableCell className="max-w-[280px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge>{t(`admin.reports.target.${report.target.type}`)}</Badge>
                        {report.target.hidden && (
                          <Badge tone="danger">{t('admin.proposals.hiddenBadge')}</Badge>
                        )}
                      </div>
                      {href ? (
                        <Link
                          href={href}
                          target={report.target.type === 'request' ? '_blank' : undefined}
                          className="mt-1 block truncate text-v2-link hover:underline"
                        >
                          {title}
                        </Link>
                      ) : (
                        <span className="mt-1 block truncate text-v2-muted">{title}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {report.target.owner?.email ? (
                        <Link
                          href={`/admin/moderation/users?q=${encodeURIComponent(report.target.owner.email)}`}
                          className="hover:underline"
                        >
                          {report.target.owner.name || report.target.owner.email}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell className="max-w-[260px]">
                      <span className="font-medium">
                        {t(`admin.reports.reason.${report.reason}`)}
                      </span>
                      {report.details && (
                        <span className="block text-sm break-words text-v2-muted">
                          {report.details}
                        </span>
                      )}
                      {report.status !== 'pending' && (
                        <span className="mt-1 block text-xs text-v2-muted">
                          {t(`admin.reports.statusBy.${report.status}`, {
                            by: report.resolvedBy ?? '—',
                          })}
                          {report.resolutionNote ? ` · ${report.resolutionNote}` : ''}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">{report.reporter.email ?? '—'}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDateTime(report.createdAt, locale)}
                    </TableCell>
                    <TableCell>
                      <PermissionGate permission="moderation.reports">
                        {report.status === 'pending' ? (
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              shape="circle"
                              aria-label={t('admin.reports.action.resolved')}
                              onClick={() =>
                                setResolving({ id: report.id, status: 'resolved', title })
                              }
                            >
                              <CheckCircle className="h-4 w-4 text-v2-primary" />
                            </Button>
                            <Button
                              variant="ghost"
                              shape="circle"
                              aria-label={t('admin.reports.action.rejected')}
                              onClick={() =>
                                setResolving({ id: report.id, status: 'rejected', title })
                              }
                            >
                              <XCircle className="h-4 w-4 text-v2-danger" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            shape="circle"
                            aria-label={t('admin.reports.reopen')}
                            // Спінер лише в рядку, який відкриваємо знову
                            loading={reopen.isPending && reopen.variables === report.id}
                            onClick={() => void doReopen(report.id)}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        )}
                      </PermissionGate>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ListState>
      </div>
      {resolving && (
        <ResolveReportDialog
          key={resolving.id}
          target={resolving}
          onClose={() => setResolving(null)}
        />
      )}
    </section>
  );
}
