'use client';

import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useLogsOverview, type ILogRouteStat, type LogRange } from '@/entities/admin';
import Link from '@shared/ui/link';
import {
  Badge,
  Button,
  ErrorState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/ui-v2';
import {
  AccountLink,
  EmptyLine,
  IpFlags,
  IpLink,
  Kpi,
  MethodTag,
  PageHeader,
  RangeSelect,
  Section,
  SeriesChart,
} from './logsUi';
import {
  RANGES,
  SECURITY_TONE,
  SUSPICIOUS_FLAGS,
  formatAgo,
  formatMs,
  useLogsT,
} from './logsFormat';

/** Огляд: скільки запитів, хто їх робить, що падає і що виглядає підозріло. */
export function LogsOverview() {
  const { t, locale, num } = useLogsT();
  const [range, setRange] = useState<LogRange>('24h');
  const { data, isLoading, isError, isFetching, refetch } = useLogsOverview(range);

  const suspicious =
    data?.topIps.filter((ip) => ip.flags.some((f) => SUSPICIOUS_FLAGS.includes(f))) ?? [];
  const errorRate = data?.totals.requests
    ? ((data.totals.errors5xx / data.totals.requests) * 100).toFixed(2)
    : '0';

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin.logs.overview.title')}
        description={t('admin.logs.overview.description')}
      >
        <RangeSelect value={range} onChange={setRange} ranges={RANGES.requests} />
      </PageHeader>

      {isLoading && <p className="text-sm text-v2-muted">{t('admin.logs.loading')}</p>}
      {isError && !data && (
        <div className="flex flex-col items-center gap-3">
          <ErrorState message={t('admin.error.generic')} />
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            {t('admin.error.retry')}
          </Button>
        </div>
      )}

      {data && (
        <div className={`space-y-6 transition-opacity ${isFetching ? 'opacity-70' : ''}`}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              label={t('admin.logs.kpi.requests')}
              value={num(data.totals.requests)}
              hint={t('admin.logs.kpi.requestsHint', {
                web: num(data.kinds.web ?? 0),
                server: num(data.kinds.server ?? 0),
              })}
            />
            <Kpi
              label={t('admin.logs.kpi.visitors')}
              value={num(data.totals.uniqueIps)}
              hint={t('admin.logs.kpi.visitorsHint', { users: num(data.totals.uniqueAccounts) })}
            />
            <Kpi
              label={t('admin.logs.kpi.serverErrors')}
              value={num(data.totals.errors5xx)}
              hint={t('admin.logs.kpi.serverErrorsHint', { rate: errorRate })}
              tone={data.totals.errors5xx ? 'danger' : undefined}
            />
            <Kpi
              label={t('admin.logs.kpi.speed')}
              value={formatMs(data.totals.p95Ms)}
              hint={t('admin.logs.kpi.speedHint', { avg: formatMs(data.totals.avgMs) })}
            />
            <Kpi
              label={t('admin.logs.kpi.clientErrors')}
              value={num(data.totals.errors4xx)}
              hint={t('admin.logs.kpi.clientErrorsHint')}
            />
            <Kpi
              label={t('admin.logs.kpi.failedLogins')}
              value={num(data.totals.failedLogins)}
              tone={data.totals.failedLogins >= 10 ? 'warning' : undefined}
            />
            <Kpi
              label={t('admin.logs.kpi.rateLimited')}
              value={num(data.totals.rateLimited)}
              hint={t('admin.logs.kpi.rateLimitedHint')}
            />
            <Kpi
              label={t('admin.logs.kpi.appErrors')}
              value={num(data.totals.appErrors)}
              hint={t('admin.logs.kpi.appErrorsHint')}
              tone={data.totals.appErrors ? 'warning' : undefined}
            />
          </div>

          {suspicious.length > 0 && (
            <Section
              title={t('admin.logs.suspicious.title')}
              description={t('admin.logs.suspicious.description')}
              action={<ShieldAlert className="size-5 text-v2-danger" aria-hidden />}
            >
              <ul className="divide-y divide-v2-border">
                {suspicious.map((ip) => (
                  <li
                    key={ip.ip}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                  >
                    <div className="space-y-1">
                      <IpLink ip={ip.ip} />
                      <IpFlags flags={ip.flags.filter((f) => SUSPICIOUS_FLAGS.includes(f))} />
                    </div>
                    <p className="text-sm text-v2-muted tabular-nums">
                      {t('admin.logs.suspicious.summary', {
                        requests: num(ip.requests),
                        errors: num(ip.errors4xx),
                        logins: num(ip.failedLogins),
                        accounts: num(ip.accountsCount),
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section
            title={t('admin.logs.chart.title')}
            description={t('admin.logs.chart.description')}
          >
            <SeriesChart data={data.series} range={range} />
          </Section>

          <div className="grid gap-6 xl:grid-cols-2">
            <Section
              title={t('admin.logs.topIps.title')}
              description={t('admin.logs.topIps.description')}
              action={
                <Link href="/admin/logs/requests" className="text-sm text-v2-link hover:underline">
                  {t('admin.logs.allRequests')}
                </Link>
              }
            >
              {data.topIps.length === 0 ? (
                <EmptyLine>{t('admin.logs.empty')}</EmptyLine>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('admin.logs.col.ip')}</TableHead>
                      <TableHead className="text-right">{t('admin.logs.col.requests')}</TableHead>
                      <TableHead className="text-right">{t('admin.logs.col.errors')}</TableHead>
                      <TableHead>{t('admin.logs.col.who')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.topIps.map((ip) => (
                      <TableRow key={ip.ip}>
                        <TableCell>
                          <IpLink ip={ip.ip} />
                          <div className="mt-1">
                            <IpFlags flags={ip.flags} />
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {num(ip.requests)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {ip.errors5xx > 0 && (
                            <span className="text-v2-danger">{num(ip.errors5xx)} / </span>
                          )}
                          {num(ip.errors4xx)}
                        </TableCell>
                        <TableCell className="max-w-[220px]">
                          {ip.accounts.map((a) => (
                            <div key={a.id}>
                              <AccountLink id={a.id} email={a.email} />
                            </div>
                          ))}
                          {ip.accountsCount > ip.accounts.length && (
                            <span className="text-xs text-v2-muted">
                              {t('admin.logs.andMore', {
                                count: ip.accountsCount - ip.accounts.length,
                              })}
                            </span>
                          )}
                          <span className="block text-xs text-v2-muted">
                            {[ip.browser, ip.os].filter(Boolean).join(' · ')} ·{' '}
                            {formatAgo(ip.lastSeen, locale)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Section>

            <Section
              title={t('admin.logs.topAccounts.title')}
              description={t('admin.logs.topAccounts.description')}
            >
              {data.topAccounts.length === 0 ? (
                <EmptyLine>{t('admin.logs.empty')}</EmptyLine>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('admin.logs.col.account')}</TableHead>
                      <TableHead className="text-right">{t('admin.logs.col.requests')}</TableHead>
                      <TableHead className="text-right">{t('admin.logs.col.errors')}</TableHead>
                      <TableHead className="text-right">{t('admin.logs.col.ips')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.topAccounts.map((a) => (
                      <TableRow key={a.accountId}>
                        <TableCell>
                          <AccountLink id={a.accountId} email={a.email} />
                          <span className="block text-xs text-v2-muted">
                            {formatAgo(a.lastSeen, locale)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{num(a.requests)}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {a.errors5xx > 0 && (
                            <span className="text-v2-danger">{num(a.errors5xx)} / </span>
                          )}
                          {num(a.errors4xx)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{num(a.ipsCount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Section>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Section
              title={t('admin.logs.topErrors.title')}
              description={t('admin.logs.topErrors.description')}
              action={
                <Link href="/admin/logs/errors" className="text-sm text-v2-link hover:underline">
                  {t('admin.logs.allErrors')}
                </Link>
              }
            >
              {data.topErrors.length === 0 ? (
                <EmptyLine>{t('admin.logs.noErrors')}</EmptyLine>
              ) : (
                <ul className="divide-y divide-v2-border">
                  {data.topErrors.map((e) => (
                    <li key={e.fingerprint} className="py-2.5">
                      <Link
                        href={`/admin/logs/errors?fingerprint=${e.fingerprint}`}
                        className="line-clamp-2 text-sm font-medium text-v2-ink hover:underline"
                      >
                        {e.message}
                      </Link>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-v2-muted">
                        <Badge tone={e.source === 'client' ? 'info' : 'danger'}>
                          {t(`admin.logs.source.${e.source}`)}
                        </Badge>
                        <span>{t('admin.logs.times', { count: e.count })}</span>
                        <span>{e.route ?? e.pages[0] ?? e.context ?? ''}</span>
                        <span>{formatAgo(e.lastSeen, locale)}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section
              title={t('admin.logs.securitySummary.title')}
              action={
                <Link href="/admin/logs/security" className="text-sm text-v2-link hover:underline">
                  {t('admin.logs.allEvents')}
                </Link>
              }
            >
              {Object.keys(data.security).length === 0 ? (
                <EmptyLine>{t('admin.logs.empty')}</EmptyLine>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {Object.entries(data.security)
                    .sort(([, a], [, b]) => (b ?? 0) - (a ?? 0))
                    .map(([type, count]) => (
                      <li key={type}>
                        <Link href={`/admin/logs/security?type=${type}`}>
                          <Badge
                            tone={SECURITY_TONE[type as keyof typeof SECURITY_TONE]}
                            className="h-7 px-2.5"
                          >
                            {t(`admin.logs.event.${type}`)} · {num(count ?? 0)}
                          </Badge>
                        </Link>
                      </li>
                    ))}
                </ul>
              )}
              {data.errorPages.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-sm font-semibold">{t('admin.logs.errorPages.title')}</p>
                  <ul className="space-y-1.5 text-sm">
                    {data.errorPages.map((p) => (
                      <li key={p.page} className="flex justify-between gap-3">
                        <span className="truncate font-mono text-xs">{p.page}</span>
                        <span className="shrink-0 tabular-nums text-v2-muted">
                          {p.errors5xx > 0 && (
                            <span className="text-v2-danger">{num(p.errors5xx)} 5xx · </span>
                          )}
                          {num(p.errors)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Section>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <RouteTable title={t('admin.logs.routes.top')} routes={data.topRoutes} metric="count" />
            <RouteTable
              title={t('admin.logs.routes.slow')}
              routes={data.slowRoutes}
              metric="avgMs"
            />
            <RouteTable
              title={t('admin.logs.routes.failing')}
              routes={data.failingRoutes}
              metric="errors5xx"
            />
          </div>

          <p className="text-xs text-v2-muted">
            {t('admin.logs.retention', {
              requests: data.retentionDays.requests,
              errors: data.retentionDays.errors,
              security: data.retentionDays.security,
            })}
          </p>
        </div>
      )}
    </div>
  );
}

function RouteTable({
  title,
  routes,
  metric,
}: {
  title: string;
  routes: ILogRouteStat[];
  metric: 'count' | 'avgMs' | 'errors5xx';
}) {
  const { t, num } = useLogsT();
  const value = (r: ILogRouteStat) =>
    metric === 'avgMs' ? formatMs(r.avgMs) : metric === 'count' ? num(r.count) : num(r.errors5xx);
  return (
    <Section title={title}>
      {routes.length === 0 ? (
        <EmptyLine>{t('admin.logs.empty')}</EmptyLine>
      ) : (
        <ul className="space-y-2">
          {routes.map((r) => (
            <li
              key={`${r.method} ${r.route}`}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <Link
                href={`/admin/logs/requests?q=${encodeURIComponent(r.route)}`}
                className="min-w-0 truncate hover:underline"
                title={`${r.method} ${r.route}`}
              >
                <MethodTag method={r.method} />
                <span className="font-mono text-xs">{r.route}</span>
              </Link>
              <span
                className={`shrink-0 tabular-nums ${metric === 'errors5xx' ? 'text-v2-danger' : 'text-v2-muted'}`}
              >
                {value(r)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
