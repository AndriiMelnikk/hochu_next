'use client';

import { useMemo, useState } from 'react';
import { useLingui } from '@lingui/react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Legend,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTrafficAnalytics, type AnalyticsRange } from '@/entities/admin';
import { useCurrentLocale } from '@shared/ui/link';
import {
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/ui-v2';

const NUMBER_LOCALE = { uk: 'uk-UA', en: 'en-US' } as const;

function MetricBars({
  items,
  formatNumber,
  barClassName,
  emptyLabel,
}: {
  items: { label: string; value: number }[];
  formatNumber: (value: number) => string;
  barClassName: string;
  emptyLabel: string;
}) {
  if (items.length === 0) return <p className="text-sm text-v2-muted">{emptyLabel}</p>;
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label} className="space-y-1.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium">{item.label}</span>
            <span className="text-v2-muted tabular-nums">{formatNumber(item.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-v2-surface-subtle">
            <div
              className={`h-full rounded-full ${barClassName}`}
              style={{ width: `${Math.round((item.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TrafficAnalytics() {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const locale = useCurrentLocale();
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const { data: response, isLoading, isError, isFetching } = useTrafficAnalytics(range);
  const data = response?.configured ? response : null;

  const formatNumber = (value: number) => value.toLocaleString(NUMBER_LOCALE[locale]);
  const series = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(NUMBER_LOCALE[locale], { day: 'numeric', month: 'short' });
    return (data?.series ?? []).map((point) => ({
      ...point,
      label: fmt.format(new Date(`${point.date}T00:00:00`)),
    }));
  }, [data?.series, locale]);

  const kpis = data
    ? [
        { label: t('admin.traffic.visitors'), value: formatNumber(data.visitors) },
        { label: t('admin.traffic.pageviews'), value: formatNumber(data.pageviews) },
        { label: t('admin.traffic.sessions'), value: formatNumber(data.sessions) },
        { label: t('admin.traffic.online'), value: formatNumber(data.onlineNow) },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{t('admin.traffic.title')}</h2>
          <p className="text-sm text-v2-muted">
            {t('admin.traffic.description')}
            {data && (
              <>
                {' · '}
                {t('admin.traffic.updated')}{' '}
                {new Date(data.generatedAt).toLocaleTimeString(NUMBER_LOCALE[locale], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </>
            )}
          </p>
        </div>
        <Select value={range} onValueChange={(v) => setRange(v as AnalyticsRange)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">{t('admin.analytics.range.7d')}</SelectItem>
            <SelectItem value="30d">{t('admin.analytics.range.30d')}</SelectItem>
            <SelectItem value="90d">{t('admin.analytics.range.90d')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading && <p className="text-sm text-v2-muted">{t('admin.traffic.loading')}</p>}

      {!isLoading && isError && !data && (
        <Card>
          <CardBody className="py-6 text-sm text-v2-muted">{t('admin.traffic.error')}</CardBody>
        </Card>
      )}

      {response && !response.configured && (
        <Card>
          <CardHead>
            <CardTitle>{t('admin.traffic.notConfigured.title')}</CardTitle>
            <CardDescription>{t('admin.traffic.notConfigured.description')}</CardDescription>
          </CardHead>
        </Card>
      )}

      {data && (
        <div className={`space-y-6 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => (
              <Card key={kpi.label}>
                <CardHead className="pb-2">
                  <CardTitle className="text-sm font-medium text-v2-muted">{kpi.label}</CardTitle>
                </CardHead>
                <CardBody>
                  <div className="text-3xl font-[550] tabular-nums">{kpi.value}</div>
                </CardBody>
              </Card>
            ))}
          </div>

          <Card>
            <CardHead>
              <CardTitle>{t('admin.traffic.trend')}</CardTitle>
              <CardDescription>{t('admin.traffic.trendDescription')}</CardDescription>
            </CardHead>
            <CardBody className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    minTickGap={24}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={12}
                    width={40}
                    allowDecimals={false}
                  />
                  <Tooltip />
                  <Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    name={t('admin.traffic.visitors')}
                    dataKey="visitors"
                    stroke="#E10600"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    name={t('admin.traffic.pageviews')}
                    dataKey="pageviews"
                    stroke="#1A1A1A"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHead>
                <CardTitle>{t('admin.traffic.sources')}</CardTitle>
                <CardDescription>{t('admin.traffic.bySessions')}</CardDescription>
              </CardHead>
              <CardBody>
                <MetricBars
                  formatNumber={formatNumber}
                  barClassName="bg-v2-primary"
                  items={data.sources}
                  emptyLabel={t('admin.traffic.empty')}
                />
              </CardBody>
            </Card>

            <Card>
              <CardHead>
                <CardTitle>{t('admin.traffic.devices')}</CardTitle>
                <CardDescription>{t('admin.traffic.bySessions')}</CardDescription>
              </CardHead>
              <CardBody>
                <MetricBars
                  formatNumber={formatNumber}
                  barClassName="bg-v2-ink"
                  items={data.devices}
                  emptyLabel={t('admin.traffic.empty')}
                />
              </CardBody>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <BreakdownTable
              title={t('admin.traffic.countries')}
              labelHead={t('admin.traffic.table.country')}
              valueHead={t('admin.traffic.table.sessions')}
              rows={data.countries}
              formatNumber={formatNumber}
              emptyLabel={t('admin.traffic.empty')}
            />
            <BreakdownTable
              title={t('admin.traffic.topPaths')}
              labelHead={t('admin.traffic.table.path')}
              valueHead={t('admin.traffic.table.views')}
              rows={data.topPaths}
              formatNumber={formatNumber}
              emptyLabel={t('admin.traffic.empty')}
              mono
            />
          </div>
        </div>
      )}
    </div>
  );
}

function BreakdownTable({
  title,
  labelHead,
  valueHead,
  rows,
  formatNumber,
  emptyLabel,
  mono = false,
}: {
  title: string;
  labelHead: string;
  valueHead: string;
  rows: { label: string; value: number }[];
  formatNumber: (value: number) => string;
  emptyLabel: string;
  mono?: boolean;
}) {
  return (
    <Card>
      <CardHead>
        <CardTitle>{title}</CardTitle>
      </CardHead>
      <CardBody>
        {rows.length === 0 ? (
          <p className="text-sm text-v2-muted">{emptyLabel}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{labelHead}</TableHead>
                <TableHead className="text-right">{valueHead}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.label}>
                  <TableCell className={mono ? 'max-w-[320px] truncate font-medium' : undefined}>
                    {row.label}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatNumber(row.value)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardBody>
    </Card>
  );
}
