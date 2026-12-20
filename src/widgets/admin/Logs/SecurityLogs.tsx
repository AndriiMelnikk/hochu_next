'use client';

import { useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  SECURITY_EVENT_TYPES,
  useSecurityEvents,
  type ISecurityFilters,
  type SecurityEventType,
} from '@/entities/admin';
import {
  Badge,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/ui-v2';
import { cn } from '@shared/utils/cn';
import { ListState } from '../shared/ListState';
import { AccountLink, IpLink, PageHeader, RangeSelect } from './logsUi';
import { RANGES, SECURITY_TONE, formatTime, useLogsT } from './logsFormat';

const IP_PATTERN = /^[0-9a-fA-F:.]{2,45}$/;

/** Входи, невдалі спроби, скидання паролів, перевищення лімітів, підроблені токени. */
export function SecurityLogs() {
  const { t, locale, num } = useLogsT();
  const params = useSearchParams();
  const initialType = params.get('type') as SecurityEventType | null;
  const [filters, setFilters] = useState<ISecurityFilters>({
    range: '7d',
    page: 1,
    type: initialType && SECURITY_EVENT_TYPES.includes(initialType) ? initialType : undefined,
  });
  const [search, setSearch] = useState('');
  const [ipInput, setIpInput] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const update = (patch: Partial<ISecurityFilters>) =>
    setFilters((f) => ({ ...f, ...patch, page: 1 }));
  const debounced = (patch: Partial<ISecurityFilters>) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update(patch), 350);
  };

  const { data, isLoading, isError, isFetching, refetch } = useSecurityEvents(filters);
  const items = data?.items ?? [];
  const byType = data?.byType ?? {};

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('admin.logs.security.title')}
        description={t('admin.logs.security.description')}
      >
        <RangeSelect
          value={filters.range}
          onChange={(range) => update({ range })}
          ranges={RANGES.security}
        />
      </PageHeader>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={t('admin.logs.security.types')}
      >
        <TypeChip active={!filters.type} onClick={() => update({ type: undefined })}>
          {t('admin.logs.security.all')}
        </TypeChip>
        {SECURITY_EVENT_TYPES.filter((type) => byType[type] || filters.type === type).map(
          (type) => (
            <TypeChip key={type} active={filters.type === type} onClick={() => update({ type })}>
              {t(`admin.logs.event.${type}`)} · {num(byType[type] ?? 0)}
            </TypeChip>
          ),
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <Input
          search
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            debounced({ q: e.target.value.trim() || undefined });
          }}
          placeholder={t('admin.logs.security.search')}
        />
        <Input
          value={ipInput}
          onChange={(e) => {
            const value = e.target.value.trim();
            setIpInput(value);
            if (!value || IP_PATTERN.test(value)) debounced({ ip: value || undefined });
          }}
          placeholder={t('admin.logs.requests.ip')}
          className="font-mono"
        />
      </div>

      <ListState
        isError={isError}
        isLoading={isLoading}
        isFetching={isFetching}
        isEmpty={items.length === 0}
        emptyText={t('admin.logs.security.empty')}
        onRetry={() => void refetch()}
        page={filters.page}
        totalPages={data?.totalPages ?? 1}
        onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.logs.col.time')}</TableHead>
              <TableHead>{t('admin.logs.col.event')}</TableHead>
              <TableHead>{t('admin.logs.col.who')}</TableHead>
              <TableHead>{t('admin.logs.col.ip')}</TableHead>
              <TableHead>{t('admin.logs.col.details')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="whitespace-nowrap text-sm tabular-nums">
                  {formatTime(e.ts, locale)}
                </TableCell>
                <TableCell>
                  <Badge tone={SECURITY_TONE[e.type]}>{t(`admin.logs.event.${e.type}`)}</Badge>
                </TableCell>
                <TableCell className="max-w-[240px]">
                  {e.accountId ? (
                    <AccountLink id={e.accountId} email={e.accountEmail ?? e.email} />
                  ) : e.email ? (
                    <span className="break-all text-sm">{e.email}</span>
                  ) : e.admin ? (
                    <span className="text-sm">{t('admin.logs.admin', { login: e.admin })}</span>
                  ) : (
                    <span className="text-v2-muted">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <IpLink ip={e.ip} />
                </TableCell>
                <TableCell className="max-w-[320px] text-xs text-v2-muted">
                  {e.reason && <p className="line-clamp-2 text-v2-ink">{e.reason}</p>}
                  <p className="truncate" title={e.ua}>
                    {e.method && e.route ? `${e.method} ${e.route}` : ''}
                    {e.ua ? ` · ${e.ua}` : ''}
                  </p>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListState>
    </div>
  );
}

function TypeChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'h-8 rounded-v2-pill border px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-v2-primary',
        active
          ? 'border-v2-ink bg-v2-ink font-semibold text-white'
          : 'border-v2-border text-v2-ink hover:bg-v2-hover',
      )}
    >
      {children}
    </button>
  );
}
