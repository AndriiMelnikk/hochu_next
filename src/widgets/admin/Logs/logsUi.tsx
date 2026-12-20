'use client';

import type { ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  IpFlag,
  LogClientKind,
  LogRange,
  ILogSeriesPoint,
  SecurityEventType,
} from '@/entities/admin';
import Link from '@shared/ui/link';
import {
  NUMBER_LOCALE,
  actorHref,
  isServerIp,
  statusTone,
  useLogsT,
  type Tone,
} from './logsFormat';
import { cn } from '@shared/utils/cn';
import {
  Badge,
  Card,
  CardBody,
  CardDescription,
  CardHead,
  CardTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui-v2';

export function RangeSelect({
  value,
  onChange,
  ranges,
}: {
  value: LogRange;
  onChange: (range: LogRange) => void;
  ranges: LogRange[];
}) {
  const { t } = useLogsT();
  return (
    <Select value={value} onValueChange={(v) => onChange(v as LogRange)}>
      <SelectTrigger className="w-[160px]" aria-label={t('admin.logs.range.label')}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ranges.map((r) => (
          <SelectItem key={r} value={r}>
            {t(`admin.logs.range.${r}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function StatusBadge({ status }: { status: number }) {
  return (
    <Badge tone={statusTone(status)} className="tabular-nums">
      {status}
    </Badge>
  );
}

export function MethodTag({ method }: { method: string }) {
  return (
    <span className="inline-block min-w-[3.25rem] font-mono text-xs font-semibold text-v2-muted">
      {method}
    </span>
  );
}

const KIND_TONE: Record<LogClientKind, Tone> = {
  web: 'success',
  server: 'info',
  bot: 'neutral',
  tool: 'warning',
};

export function KindBadge({ kind }: { kind: LogClientKind }) {
  const { t } = useLogsT();
  return <Badge tone={KIND_TONE[kind]}>{t(`admin.logs.kind.${kind}`)}</Badge>;
}

const FLAG_TONE: Record<IpFlag, Tone> = {
  server: 'info',
  heavy: 'warning',
  scanner: 'danger',
  rate_limited: 'warning',
  brute_force: 'danger',
  many_accounts: 'warning',
  bot: 'neutral',
  tool: 'neutral',
};

/** Ознаки, через які IP варто перевірити (пояснення — у підказці). */
export function IpFlags({ flags }: { flags: IpFlag[] }) {
  const { t } = useLogsT();
  if (!flags.length) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {flags.map((flag) => (
        <Badge key={flag} tone={FLAG_TONE[flag]} title={t(`admin.logs.flag.${flag}.hint`)}>
          {t(`admin.logs.flag.${flag}`)}
        </Badge>
      ))}
    </span>
  );
}

/** IP з переходом на профіль адреси. Запити з 127.0.0.1 — це сервер сайту, а не людина. */
export function IpLink({ ip, className }: { ip: string; className?: string }) {
  const { t } = useLogsT();
  return (
    <Link
      href={actorHref({ ip })}
      className={cn('font-mono text-sm text-v2-link hover:underline', className)}
      title={isServerIp(ip) ? t('admin.logs.serverIpHint') : undefined}
    >
      {isServerIp(ip) ? t('admin.logs.serverIp') : ip}
    </Link>
  );
}

export function AccountLink({ id, email }: { id: string; email?: string | null }) {
  return (
    <Link
      href={actorHref({ accountId: id })}
      className="text-sm text-v2-link hover:underline break-all"
    >
      {email ?? id.slice(-8)}
    </Link>
  );
}

export function Kpi({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: 'danger' | 'warning';
}) {
  return (
    <Card>
      <CardHead className="pb-1">
        <CardTitle className="text-sm font-medium text-v2-muted">{label}</CardTitle>
      </CardHead>
      <CardBody>
        <div
          className={cn(
            'text-2xl font-[550] tabular-nums',
            tone === 'danger' && 'text-v2-danger',
            tone === 'warning' && 'text-[color:var(--v2-warning)]',
          )}
        >
          {value}
        </div>
        {hint && <p className="mt-1 text-xs text-v2-muted">{hint}</p>}
      </CardBody>
    </Card>
  );
}

export function Section({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHead className="flex flex-row items-start justify-between gap-3">
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action}
      </CardHead>
      <CardBody>{children}</CardBody>
    </Card>
  );
}

const SPAN_FORMAT: Record<LogRange, Intl.DateTimeFormatOptions> = {
  '1h': { hour: '2-digit', minute: '2-digit' },
  '24h': { hour: '2-digit', minute: '2-digit' },
  '7d': { day: 'numeric', month: 'short', hour: '2-digit' },
  '14d': { day: 'numeric', month: 'short', hour: '2-digit' },
  '30d': { day: 'numeric', month: 'short' },
  '90d': { day: 'numeric', month: 'short' },
};

/** Запити за період стовпчиками: успішні, помилки клієнта (4xx), збої сервера (5xx). */
export function SeriesChart({ data, range }: { data: ILogSeriesPoint[]; range: LogRange }) {
  const { t, locale } = useLogsT();
  const fmt = new Intl.DateTimeFormat(NUMBER_LOCALE[locale], SPAN_FORMAT[range]);
  const rows = data.map((p) => ({
    label: fmt.format(new Date(p.ts)),
    ok: Math.max(0, p.requests - p.errors - p.warnings),
    warnings: p.warnings,
    errors: p.errors,
  }));
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} barCategoryGap={2}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} minTickGap={24} />
          <YAxis tickLine={false} axisLine={false} fontSize={11} width={36} allowDecimals={false} />
          <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
          <Legend iconType="square" wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="ok"
            name={t('admin.logs.chart.ok')}
            stackId="a"
            fill="#C9CCD1"
            isAnimationActive={false}
          />
          <Bar
            dataKey="warnings"
            name={t('admin.logs.chart.4xx')}
            stackId="a"
            fill="#F5A524"
            isAnimationActive={false}
          />
          <Bar
            dataKey="errors"
            name={t('admin.logs.chart.5xx')}
            stackId="a"
            fill="#E10600"
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Маленький графік частоти помилки за період. */
export function Spark({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  return (
    <svg
      viewBox={`0 0 ${values.length * 4} 20`}
      className="h-5 w-24"
      aria-hidden
      preserveAspectRatio="none"
    >
      {values.map((v, i) => (
        <rect
          key={i}
          x={i * 4}
          y={20 - (v / max) * 20}
          width={3}
          height={(v / max) * 20}
          className={v ? 'fill-v2-danger' : 'fill-v2-border'}
        />
      ))}
    </svg>
  );
}

export function EmptyLine({ children }: { children: ReactNode }) {
  return <p className="text-sm text-v2-muted">{children}</p>;
}

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-[550] leading-9 text-v2-ink">{title}</h1>
        {description && <p className="mt-1 text-v2-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
