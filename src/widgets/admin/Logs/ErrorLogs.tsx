'use client';

import { useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  useErrorGroups,
  useErrorOccurrences,
  type IErrorGroup,
  type IErrorGroupFilters,
  type LogErrorSource,
  type LogRange,
} from '@/entities/admin';
import {
  Badge,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
  Pagination,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/ui-v2';
import { ListState } from '../shared/ListState';
import { FilterSelect } from './RequestLogs';
import { AccountLink, EmptyLine, IpLink, PageHeader, RangeSelect, Spark } from './logsUi';
import { RANGES, formatAgo, formatTime, useLogsT } from './logsFormat';

const SOURCES: ('all' | LogErrorSource)[] = ['all', 'http', 'app', 'client'];
const SOURCE_TONE: Record<LogErrorSource, 'danger' | 'warning' | 'info'> = {
  http: 'danger',
  app: 'warning',
  client: 'info',
};

/** Помилки, згруповані за причиною: збої API, помилки бекенду поза запитами, помилки в браузері. */
export function ErrorLogs() {
  const { t, locale, num } = useLogsT();
  const params = useSearchParams();
  const [filters, setFilters] = useState<IErrorGroupFilters>({ range: '7d' });
  const [search, setSearch] = useState('');
  const [openFp, setOpenFp] = useState<string | null>(() => {
    const fp = params.get('fingerprint');
    return fp && /^[0-9a-f]{16}$/.test(fp) ? fp : null;
  });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { data, isLoading, isError, isFetching, refetch } = useErrorGroups(filters);
  const groups = data?.groups ?? [];
  const total = Object.values(data?.bySource ?? {}).reduce((a, b) => a + (b ?? 0), 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('admin.logs.errors.title')}
        description={t('admin.logs.errors.description')}
      >
        <RangeSelect
          value={filters.range}
          onChange={(range: LogRange) => setFilters((f) => ({ ...f, range }))}
          ranges={RANGES.errors}
        />
      </PageHeader>

      <Tabs
        value={filters.source ?? 'all'}
        onValueChange={(v) =>
          setFilters((f) => ({ ...f, source: v === 'all' ? undefined : (v as LogErrorSource) }))
        }
      >
        <TabsList className="overflow-x-auto">
          {SOURCES.map((s) => (
            <TabsTrigger key={s} value={s}>
              {t(`admin.logs.source.${s}`)} ({num(s === 'all' ? total : (data?.bySource[s] ?? 0))})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <p className="text-sm text-v2-muted">
        {t(`admin.logs.source.${filters.source ?? 'all'}.hint`)}
      </p>

      <div className="grid gap-3 md:grid-cols-[1fr_180px]">
        <Input
          search
          value={search}
          onChange={(e) => {
            const value = e.target.value;
            setSearch(value);
            clearTimeout(timer.current);
            timer.current = setTimeout(
              () => setFilters((f) => ({ ...f, q: value.trim() || undefined })),
              350,
            );
          }}
          placeholder={t('admin.logs.errors.search')}
        />
        <FilterSelect
          value={filters.level ?? 'all'}
          options={['all', 'error', 'warn']}
          label={(l) => t(`admin.logs.level.${l}`)}
          onChange={(v) =>
            setFilters((f) => ({ ...f, level: v === 'all' ? undefined : (v as 'error' | 'warn') }))
          }
        />
      </div>

      <ListState
        isError={isError}
        isLoading={isLoading}
        isFetching={isFetching}
        isEmpty={groups.length === 0}
        emptyText={t('admin.logs.noErrors')}
        onRetry={() => void refetch()}
        page={1}
        totalPages={1}
        onPageChange={() => {}}
      >
        <ul className="divide-y divide-v2-border rounded-v2-xl border border-v2-border">
          {groups.map((g) => (
            <li key={g.fingerprint}>
              <button
                type="button"
                onClick={() => setOpenFp(g.fingerprint)}
                className="flex w-full flex-wrap items-center gap-4 px-4 py-3 text-left hover:bg-v2-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-v2-primary"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="line-clamp-2 text-sm font-medium text-v2-ink">{g.message}</p>
                  <p className="flex flex-wrap items-center gap-2 text-xs text-v2-muted">
                    <Badge tone={SOURCE_TONE[g.source]}>{t(`admin.logs.source.${g.source}`)}</Badge>
                    {g.level === 'warn' && (
                      <Badge tone="neutral">{t('admin.logs.level.warn')}</Badge>
                    )}
                    {g.status && <span className="tabular-nums">{g.status}</span>}
                    <span className="font-mono">
                      {g.route ? `${g.method ?? ''} ${g.route}` : (g.context ?? g.pages[0] ?? '')}
                    </span>
                  </p>
                </div>
                <Spark values={g.spark} />
                <div className="w-36 shrink-0 text-right text-xs text-v2-muted">
                  <p className="text-sm font-semibold text-v2-ink tabular-nums">
                    {t('admin.logs.times', { count: g.count })}
                  </p>
                  <p>
                    {g.accountsCount > 0 &&
                      `${t('admin.logs.users', { count: g.accountsCount })} · `}
                    {formatAgo(g.lastSeen, locale)}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </ListState>

      <ErrorGroupModal
        fingerprint={openFp}
        group={groups.find((g) => g.fingerprint === openFp)}
        onClose={() => setOpenFp(null)}
      />
    </div>
  );
}

function ErrorGroupModal({
  fingerprint,
  group,
  onClose,
}: {
  fingerprint: string | null;
  group?: IErrorGroup;
  onClose: () => void;
}) {
  const { t, locale } = useLogsT();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useErrorOccurrences(fingerprint, page);
  const first = data?.items[0];
  const message = group?.message ?? first?.message ?? '';
  const stack = group?.stack ?? data?.items.find((i) => i.stack)?.stack;

  return (
    <Modal
      open={!!fingerprint}
      onOpenChange={(open) => {
        if (!open) {
          setPage(1);
          onClose();
        }
      }}
    >
      <ModalContent className="max-w-[960px]">
        <ModalHeader>
          <ModalTitle className="pr-10 text-lg leading-6 break-words">{message || '…'}</ModalTitle>
          <ModalDescription>
            {group
              ? t('admin.logs.errors.groupSummary', {
                  count: group.count,
                  users: group.accountsCount,
                  ips: group.ipsCount,
                  first: formatTime(group.firstSeen, locale),
                })
              : data && t('admin.logs.times', { count: data.total })}
          </ModalDescription>
        </ModalHeader>
        <ModalBody className="space-y-5 overflow-y-auto">
          {(group?.route || first?.route || group?.context || first?.context) && (
            <p className="text-sm">
              <span className="text-v2-muted">{t('admin.logs.errors.where')} </span>
              <code>
                {group?.route
                  ? `${group.method ?? ''} ${group.route}`
                  : first?.route
                    ? `${first.method ?? ''} ${first.route}`
                    : (group?.context ?? first?.context)}
              </code>
            </p>
          )}
          {group && group.pages.length > 0 && (
            <div className="text-sm">
              <p className="text-v2-muted">{t('admin.logs.errors.pages')}</p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {group.pages.map((p) => (
                  <li key={p}>
                    <Badge tone="neutral" className="font-mono">
                      {p}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {stack && (
            <div>
              <p className="mb-1 text-sm text-v2-muted">{t('admin.logs.errors.stack')}</p>
              <pre className="max-h-72 overflow-auto rounded-v2-lg bg-v2-surface-subtle p-3 font-mono text-[11px] leading-4 whitespace-pre-wrap break-all">
                {stack}
              </pre>
            </div>
          )}

          <div>
            <p className="mb-2 text-sm font-semibold">{t('admin.logs.errors.occurrences')}</p>
            {isLoading && <EmptyLine>{t('admin.logs.loading')}</EmptyLine>}
            <ul className="divide-y divide-v2-border text-sm">
              {data?.items.map((o) => (
                <li key={o.id} className="grid gap-1 py-2 sm:grid-cols-[150px_1fr]">
                  <span className="tabular-nums text-v2-muted">{formatTime(o.ts, locale)}</span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {o.accountId ? <AccountLink id={o.accountId} email={o.email} /> : null}
                      {o.admin && <span>{t('admin.logs.admin', { login: o.admin })}</span>}
                      {o.ip && <IpLink ip={o.ip} />}
                      {o.page && <span className="font-mono text-xs">{o.page}</span>}
                      {o.status && <span className="tabular-nums text-v2-muted">{o.status}</span>}
                    </p>
                    <p className="truncate text-xs text-v2-muted">
                      {[o.browser, o.os].filter(Boolean).join(' · ')}
                      {o.requestId && ` · ${t('admin.logs.detail.requestId')}: ${o.requestId}`}
                      {o.code && ` · ${o.code}`}
                    </p>
                    {o.message !== message && <p className="line-clamp-2 text-xs">{o.message}</p>}
                  </div>
                </li>
              ))}
            </ul>
            {data && data.totalPages > 1 && (
              <Pagination
                className="mt-3"
                currentPage={page}
                totalPages={data.totalPages}
                onPageChange={setPage}
              />
            )}
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
