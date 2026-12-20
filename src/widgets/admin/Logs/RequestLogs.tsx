'use client';

import { Fragment, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import {
  useRequestLogs,
  type IRequestLog,
  type IRequestLogFilters,
  type LogClientKind,
  type LogRange,
} from '@/entities/admin';
import Link from '@shared/ui/link';
import {
  Badge,
  Input,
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
} from '@/ui-v2';
import { ListState } from '../shared/ListState';
import {
  AccountLink,
  IpLink,
  KindBadge,
  MethodTag,
  PageHeader,
  RangeSelect,
  StatusBadge,
} from './logsUi';
import { RANGES, formatMs, formatTime, useLogsT } from './logsFormat';

const STATUSES = ['all', '2xx', '3xx', '4xx', '5xx', '401', '403', '404', '429'];
const METHODS = ['all', 'GET', 'POST', 'PATCH', 'PUT', 'DELETE'];
const KINDS: ('all' | LogClientKind)[] = ['all', 'web', 'server', 'bot', 'tool'];
const IP_PATTERN = /^[0-9a-fA-F:.]{2,45}$/;
const ACCOUNT_PATTERN = /^[0-9a-f]{24}$/i;

/** Усі запити до API з фільтрами. Фільтри можна передати посиланням: `?ip=`, `?accountId=`, `?status=`, `?q=`. */
export function RequestLogs() {
  const { t, locale, num } = useLogsT();
  const params = useSearchParams();
  const initialIp = params.get('ip') ?? '';
  const [filters, setFilters] = useState<IRequestLogFilters>(() => ({
    range: (params.get('range') as LogRange) || '24h',
    page: 1,
    status: params.get('status') ?? undefined,
    q: params.get('q') ?? undefined,
    ip: IP_PATTERN.test(initialIp) ? initialIp : undefined,
    accountId: ACCOUNT_PATTERN.test(params.get('accountId') ?? '')
      ? params.get('accountId')!
      : undefined,
  }));
  const [search, setSearch] = useState(filters.q ?? '');
  const [ipInput, setIpInput] = useState(filters.ip ?? '');
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const update = (patch: Partial<IRequestLogFilters>) =>
    setFilters((f) => ({ ...f, ...patch, page: 1 }));
  const debounced = (patch: Partial<IRequestLogFilters>) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update(patch), 350);
  };

  const { data, isLoading, isError, isFetching, refetch } = useRequestLogs(filters);
  const items = data?.items ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('admin.logs.requests.title')}
        description={t('admin.logs.requests.description')}
      >
        <RangeSelect
          value={filters.range}
          onChange={(range) => update({ range })}
          ranges={RANGES.requests}
        />
      </PageHeader>

      <div className="grid gap-3 md:grid-cols-[1fr_200px_repeat(3,150px)]">
        <Input
          search
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            debounced({ q: e.target.value.trim() || undefined });
          }}
          placeholder={t('admin.logs.requests.search')}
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
        <FilterSelect
          value={filters.status ?? 'all'}
          options={STATUSES}
          label={(s) => (s === 'all' ? t('admin.logs.filter.anyStatus') : s)}
          onChange={(v) => update({ status: v === 'all' ? undefined : v })}
        />
        <FilterSelect
          value={filters.method ?? 'all'}
          options={METHODS}
          label={(m) => (m === 'all' ? t('admin.logs.filter.anyMethod') : m)}
          onChange={(v) => update({ method: v === 'all' ? undefined : v })}
        />
        <FilterSelect
          value={filters.kind ?? 'all'}
          options={KINDS}
          label={(k) => (k === 'all' ? t('admin.logs.filter.anyKind') : t(`admin.logs.kind.${k}`))}
          onChange={(v) => update({ kind: v === 'all' ? undefined : (v as LogClientKind) })}
        />
      </div>

      {filters.accountId && (
        <Badge tone="info" className="h-7 gap-1.5 pr-1">
          {t('admin.logs.requests.accountFilter')}{' '}
          {items.find((i) => i.accountId === filters.accountId)?.email ??
            filters.accountId.slice(-8)}
          <button
            type="button"
            aria-label={t('admin.logs.clearFilter')}
            className="rounded-v2-pill p-0.5 hover:bg-v2-hover"
            onClick={() => update({ accountId: undefined })}
          >
            <X className="size-3.5" />
          </button>
        </Badge>
      )}

      {data && (
        <p className="text-sm text-v2-muted">
          {t('admin.logs.requests.found', { count: num(data.total) })}
        </p>
      )}

      <ListState
        isError={isError}
        isLoading={isLoading}
        isFetching={isFetching}
        isEmpty={items.length === 0}
        emptyText={t('admin.logs.requests.empty')}
        onRetry={() => void refetch()}
        page={filters.page}
        totalPages={data?.totalPages ?? 1}
        onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.logs.col.time')}</TableHead>
              <TableHead>{t('admin.logs.col.request')}</TableHead>
              <TableHead>{t('admin.logs.col.status')}</TableHead>
              <TableHead className="text-right">{t('admin.logs.col.duration')}</TableHead>
              <TableHead>{t('admin.logs.col.ip')}</TableHead>
              <TableHead>{t('admin.logs.col.who')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <Fragment key={item.id}>
                <TableRow
                  className="cursor-pointer"
                  onClick={() => setOpen(open === item.id ? null : item.id)}
                  aria-expanded={open === item.id}
                >
                  <TableCell className="whitespace-nowrap text-sm tabular-nums">
                    {formatTime(item.ts, locale)}
                  </TableCell>
                  <TableCell className="max-w-[420px]">
                    <div className="flex items-baseline gap-1">
                      <MethodTag method={item.method} />
                      <span className="truncate font-mono text-xs" title={item.path}>
                        {item.path}
                      </span>
                    </div>
                    {item.errorMessage && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-v2-danger">
                        {item.errorMessage}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                  <TableCell
                    className={`text-right tabular-nums text-sm ${item.durationMs >= 1000 ? 'text-v2-danger' : ''}`}
                  >
                    {formatMs(item.durationMs)}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <IpLink ip={item.ip} />
                  </TableCell>
                  <TableCell className="max-w-[220px]" onClick={(e) => e.stopPropagation()}>
                    {item.accountId ? (
                      <AccountLink id={item.accountId} email={item.email} />
                    ) : item.admin ? (
                      <span className="text-sm">
                        {t('admin.logs.admin', { login: item.admin })}
                      </span>
                    ) : (
                      <KindBadge kind={item.kind} />
                    )}
                    {item.page && (
                      <span className="block truncate font-mono text-[11px] text-v2-muted">
                        {item.page}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
                {open === item.id && (
                  <TableRow className="bg-v2-surface-subtle hover:bg-v2-surface-subtle">
                    <TableCell colSpan={6}>
                      <RequestDetails item={item} />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </ListState>
    </div>
  );
}

function RequestDetails({ item }: { item: IRequestLog }) {
  const { t, locale } = useLogsT();
  const rows: [string, React.ReactNode][] = [
    [t('admin.logs.detail.time'), formatTime(item.ts, locale)],
    [
      t('admin.logs.detail.route'),
      <code key="r">
        {item.method} {item.route}
      </code>,
    ],
    [t('admin.logs.detail.page'), item.page ?? '—'],
    [t('admin.logs.detail.client'), <KindBadge key="k" kind={item.kind} />],
    [
      t('admin.logs.detail.browser'),
      [item.browser, item.os, item.device].filter(Boolean).join(' · ') || '—',
    ],
    [
      t('admin.logs.detail.ua'),
      <span key="ua" className="break-all font-mono text-xs">
        {item.ua ?? '—'}
      </span>,
    ],
    [
      t('admin.logs.detail.error'),
      item.errorMessage ? `${item.errorCode ?? ''} ${item.errorMessage}` : '—',
    ],
    [
      t('admin.logs.detail.requestId'),
      <code key="id" className="text-xs">
        {item.requestId}
      </code>,
    ],
  ];
  return (
    <div className="space-y-3 py-1">
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[160px_1fr]">
        {rows.map(([label, value]) => (
          <Fragment key={label}>
            <dt className="text-v2-muted">{label}</dt>
            <dd className="min-w-0">{value}</dd>
          </Fragment>
        ))}
      </dl>
      {item.fingerprint && (
        <Link
          href={`/admin/logs/errors?fingerprint=${item.fingerprint}`}
          className="inline-block text-sm text-v2-link hover:underline"
        >
          {t('admin.logs.detail.openError')}
        </Link>
      )}
    </div>
  );
}

function FilterSelect<T extends string>({
  value,
  options,
  label,
  onChange,
}: {
  value: T;
  options: T[];
  label: (value: T) => string;
  onChange: (value: T) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {label(o)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export { FilterSelect };
