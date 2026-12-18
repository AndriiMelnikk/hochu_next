'use client';

import { useMemo, useState } from 'react';
import { useLingui } from '@lingui/react';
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
import { useProductAnalytics, type AnalyticsRange, type IProductCounter } from '@/entities/admin';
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
} from '@/ui-v2';

const NUMBER_LOCALE = { uk: 'uk-UA', en: 'en-US' } as const;

type Translate = (id: string, values?: Record<string, string | number>) => string;

/** «+4 за період · +100% до попереднього» — порівняння з таким самим попереднім періодом. */
function PeriodNote({ counter, t }: { counter: IProductCounter; t: Translate }) {
  const { current, previous } = counter;
  const change = previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;

  return (
    <p className="mt-1 text-sm text-v2-muted">
      {t('admin.analytics.inPeriod', { count: current })}
      {change !== null && (
        <span className={change >= 0 ? 'text-v2-primary' : undefined}>
          {' · '}
          {t('admin.analytics.vsPrevious', { change: `${change > 0 ? '+' : ''}${change}%` })}
        </span>
      )}
    </p>
  );
}

export function AnalyticsOverview() {
  const { i18n } = useLingui();
  const t: Translate = (id, values) => i18n._(id, values);
  const locale = useCurrentLocale();
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const { data, isLoading, isError, isFetching } = useProductAnalytics(range);

  const formatNumber = (value: number) => value.toLocaleString(NUMBER_LOCALE[locale]);
  // 90 днів — по тижнях, щоб стовпчики лишались читабельними.
  const series = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(NUMBER_LOCALE[locale], { day: 'numeric', month: 'short' });
    const points = data?.series ?? [];
    const size = range === '90d' ? 7 : 1;
    const buckets = [];
    for (let i = 0; i < points.length; i += size) {
      const chunk = points.slice(i, i + size);
      buckets.push({
        label: fmt.format(new Date(`${chunk[0].date}T00:00:00`)),
        users: chunk.reduce((sum, p) => sum + p.users, 0),
        requests: chunk.reduce((sum, p) => sum + p.requests, 0),
        proposals: chunk.reduce((sum, p) => sum + p.proposals, 0),
      });
    }
    return buckets;
  }, [data?.series, locale, range]);

  const categories = (data?.categories ?? []).map((item) => ({
    key: item.id ?? 'none',
    label:
      item.id === 'other'
        ? t('admin.analytics.otherCategories')
        : (item.title?.[locale] ?? t('admin.analytics.noCategory')),
    value: item.count,
  }));
  const maxCategory = Math.max(...categories.map((item) => item.value), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{t('admin.analytics.productTitle')}</h2>
          <p className="text-sm text-v2-muted">{t('admin.analytics.productDescription')}</p>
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

      {isLoading && <p className="text-sm text-v2-muted">{t('admin.analytics.loading')}</p>}

      {!isLoading && isError && !data && (
        <Card>
          <CardBody className="py-6 text-sm text-v2-muted">{t('admin.analytics.error')}</CardBody>
        </Card>
      )}

      {data && (
        <div className={`space-y-6 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <CardHead className="pb-2">
                <CardTitle className="text-sm font-medium text-v2-muted">
                  {t('admin.analytics.totalUsers')}
                </CardTitle>
              </CardHead>
              <CardBody>
                <div className="text-3xl font-[550] tabular-nums">
                  {formatNumber(data.totals.users)}
                </div>
                <PeriodNote counter={data.period.users} t={t} />
                <p className="mt-1 text-xs text-v2-muted">
                  {t('admin.analytics.roles', {
                    buyers: formatNumber(data.totals.buyers),
                    sellers: formatNumber(data.totals.sellers),
                  })}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardHead className="pb-2">
                <CardTitle className="text-sm font-medium text-v2-muted">
                  {t('admin.analytics.newRequests')}
                </CardTitle>
              </CardHead>
              <CardBody>
                <div className="text-3xl font-[550] tabular-nums">
                  {formatNumber(data.period.requests.current)}
                </div>
                <PeriodNote counter={data.period.requests} t={t} />
              </CardBody>
            </Card>

            <Card>
              <CardHead className="pb-2">
                <CardTitle className="text-sm font-medium text-v2-muted">
                  {t('admin.analytics.activeRequests')}
                </CardTitle>
              </CardHead>
              <CardBody>
                <div className="text-3xl font-[550] tabular-nums">
                  {formatNumber(data.totals.activeRequests)}
                </div>
                <p className="mt-1 text-sm text-v2-muted">
                  {t('admin.analytics.withoutProposals', {
                    count: formatNumber(data.totals.activeWithoutProposals),
                  })}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardHead className="pb-2">
                <CardTitle className="text-sm font-medium text-v2-muted">
                  {t('admin.analytics.totalProposals')}
                </CardTitle>
              </CardHead>
              <CardBody>
                <div className="text-3xl font-[550] tabular-nums">
                  {formatNumber(data.totals.proposals)}
                </div>
                <PeriodNote counter={data.period.proposals} t={t} />
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHead>
              <CardTitle>{t('admin.analytics.activity')}</CardTitle>
              <CardDescription>{t('admin.analytics.activityDescription')}</CardDescription>
            </CardHead>
            <CardBody className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} barGap={1} barCategoryGap="20%">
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
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                  <Legend iconType="square" wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    name={t('admin.analytics.series.users')}
                    dataKey="users"
                    fill="#E10600"
                    radius={[2, 2, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    name={t('admin.analytics.series.requests')}
                    dataKey="requests"
                    fill="#1A1A1A"
                    radius={[2, 2, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    name={t('admin.analytics.series.proposals')}
                    dataKey="proposals"
                    fill="#9A9A9A"
                    radius={[2, 2, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>

          <Card>
            <CardHead>
              <CardTitle>{t('admin.analytics.categoryDistribution')}</CardTitle>
              <CardDescription>{t('admin.analytics.popularCategories')}</CardDescription>
            </CardHead>
            <CardBody>
              {categories.length === 0 ? (
                <p className="text-sm text-v2-muted">{t('admin.analytics.empty')}</p>
              ) : (
                <ul className="space-y-3">
                  {categories.map((item) => (
                    <li key={item.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium">{item.label}</span>
                        <span className="text-v2-muted tabular-nums">
                          {formatNumber(item.value)}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-v2-surface-subtle">
                        <div
                          className="h-full rounded-full bg-v2-primary"
                          style={{ width: `${Math.round((item.value / maxCategory) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
