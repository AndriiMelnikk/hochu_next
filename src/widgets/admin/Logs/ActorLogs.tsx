'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useActorLogs, type LogRange } from '@/entities/admin';
import Link from '@shared/ui/link';
import { Badge, Button, ErrorState } from '@/ui-v2';
import {
  AccountLink,
  EmptyLine,
  IpFlags,
  IpLink,
  KindBadge,
  Kpi,
  MethodTag,
  PageHeader,
  RangeSelect,
  Section,
  SeriesChart,
  StatusBadge,
} from './logsUi';
import {
  RANGES,
  SECURITY_TONE,
  formatAgo,
  formatMs,
  formatTime,
  isServerIp,
  useLogsT,
} from './logsFormat';

const IP_PATTERN = /^[0-9a-fA-F:.]{2,45}$/;
const ACCOUNT_PATTERN = /^[0-9a-f]{24}$/i;

/** Профіль однієї IP-адреси або одного акаунта: що робив, звідки, з яких браузерів, що ламалося. */
export function ActorLogs() {
  const { t, locale, num } = useLogsT();
  const params = useSearchParams();
  const ipParam = params.get('ip') ?? '';
  const accountParam = params.get('accountId') ?? '';
  const ip = IP_PATTERN.test(ipParam) ? ipParam : undefined;
  const accountId = !ip && ACCOUNT_PATTERN.test(accountParam) ? accountParam : undefined;
  const [range, setRange] = useState<LogRange>('14d');
  const { data, isLoading, isError, refetch } = useActorLogs({ ip, accountId, range });

  if (!ip && !accountId) {
    return <EmptyLine>{t('admin.logs.actor.missing')}</EmptyLine>;
  }

  const title = ip
    ? isServerIp(ip)
      ? t('admin.logs.serverIp')
      : t('admin.logs.actor.ipTitle', { ip })
    : (data?.account?.email ?? t('admin.logs.actor.accountTitle'));
  const filterQuery = ip ? `ip=${encodeURIComponent(ip)}` : `accountId=${accountId}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={
          ip && isServerIp(ip) ? t('admin.logs.serverIpHint') : t('admin.logs.actor.description')
        }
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
        <div className="space-y-6">
          {data.flags.length > 0 && <IpFlags flags={data.flags} />}

          {data.account && (
            <Section title={t('admin.logs.actor.account')}>
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[180px_1fr]">
                <dt className="text-v2-muted">Email</dt>
                <dd className="break-all">{data.account.email}</dd>
                <dt className="text-v2-muted">{t('admin.logs.actor.registered')}</dt>
                <dd>{formatTime(data.account.createdAt, locale)}</dd>
                <dt className="text-v2-muted">{t('admin.logs.actor.profiles')}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {data.account.profiles.map((p) => (
                    <Badge
                      key={p.id}
                      tone={p.blocked ? 'danger' : p.type === 'seller' ? 'info' : 'neutral'}
                    >
                      {p.name || '—'} · {t(`admin.users.profile.${p.type}`)}
                      {p.blocked && ` · ${t('admin.logs.actor.blocked')}`}
                    </Badge>
                  ))}
                </dd>
                {data.account.telegram && (
                  <>
                    <dt className="text-v2-muted">Telegram</dt>
                    <dd>@{data.account.telegram}</dd>
                  </>
                )}
              </dl>
              <Link
                href={`/admin/moderation/users?q=${encodeURIComponent(data.account.email)}`}
                className="mt-3 inline-block text-sm text-v2-link hover:underline"
              >
                {t('admin.logs.actor.openModeration')}
              </Link>
            </Section>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi
              label={t('admin.logs.kpi.requests')}
              value={num(data.totals.requests)}
              hint={
                data.totals.firstSeen
                  ? t('admin.logs.actor.seen', {
                      first: formatTime(data.totals.firstSeen, locale),
                      last: formatAgo(data.totals.lastSeen, locale),
                    })
                  : undefined
              }
            />
            <Kpi
              label={t('admin.logs.kpi.serverErrors')}
              value={num(data.totals.errors5xx)}
              tone={data.totals.errors5xx ? 'danger' : undefined}
            />
            <Kpi label={t('admin.logs.kpi.clientErrors')} value={num(data.totals.errors4xx)} />
            <Kpi
              label={t('admin.logs.kpi.failedLogins')}
              value={num(data.totals.failedLogins)}
              hint={t('admin.logs.actor.rateLimited', { count: data.totals.rateLimited })}
              tone={data.totals.failedLogins >= 5 ? 'warning' : undefined}
            />
          </div>

          <Section
            title={t('admin.logs.chart.title')}
            action={
              <Link
                href={`/admin/logs/requests?${filterQuery}&range=${range}`}
                className="text-sm text-v2-link hover:underline"
              >
                {t('admin.logs.allRequests')}
              </Link>
            }
          >
            <SeriesChart data={data.series} range={range} />
          </Section>

          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={ip ? t('admin.logs.actor.accounts') : t('admin.logs.actor.ips')}>
              {data.related.length === 0 ? (
                <EmptyLine>
                  {ip ? t('admin.logs.actor.noAccounts') : t('admin.logs.empty')}
                </EmptyLine>
              ) : (
                <ul className="space-y-2">
                  {data.related.map((r) => (
                    <li
                      key={r.accountId ?? r.ip}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      {r.accountId ? (
                        <AccountLink id={r.accountId} email={r.email} />
                      ) : (
                        <IpLink ip={r.ip!} />
                      )}
                      <span className="shrink-0 text-xs text-v2-muted tabular-nums">
                        {num(r.count)} · {formatAgo(r.lastSeen, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section title={t('admin.logs.actor.agents')}>
              {data.agents.length === 0 ? (
                <EmptyLine>{t('admin.logs.empty')}</EmptyLine>
              ) : (
                <ul className="space-y-3">
                  {data.agents.map((a) => (
                    <li key={a.ua ?? 'none'} className="text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2">
                          <KindBadge kind={a.kind} />
                          {[a.browser, a.os, a.device].filter(Boolean).join(' · ') || '—'}
                        </span>
                        <span className="text-xs text-v2-muted tabular-nums">{num(a.count)}</span>
                      </div>
                      <p className="mt-0.5 break-all font-mono text-[11px] text-v2-muted">
                        {a.ua ?? '—'}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={t('admin.logs.actor.routes')}>
              {data.routes.length === 0 ? (
                <EmptyLine>{t('admin.logs.empty')}</EmptyLine>
              ) : (
                <ul className="space-y-2">
                  {data.routes.map((r) => (
                    <li
                      key={`${r.method} ${r.route}`}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="min-w-0 truncate">
                        <MethodTag method={r.method} />
                        <span className="font-mono text-xs">{r.route}</span>
                      </span>
                      <span className="shrink-0 text-xs text-v2-muted tabular-nums">
                        {num(r.count)}
                        {r.errors > 0 && (
                          <span className="text-v2-danger"> · {num(r.errors)} ✕</span>
                        )}{' '}
                        · {formatMs(r.avgMs)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {data.statuses.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {data.statuses.map((s) => (
                    <span key={s.status} className="flex items-center gap-1 text-xs text-v2-muted">
                      <StatusBadge status={s.status} /> {num(s.count)}
                    </span>
                  ))}
                </div>
              )}
            </Section>

            <Section title={t('admin.logs.actor.pages')}>
              {data.pages.length === 0 ? (
                <EmptyLine>{t('admin.logs.empty')}</EmptyLine>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {data.pages.map((p) => (
                    <li key={p.page} className="flex justify-between gap-3">
                      <span className="truncate font-mono text-xs">{p.page}</span>
                      <span className="text-xs text-v2-muted tabular-nums">{num(p.count)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={t('admin.logs.actor.security')}>
              {data.security.length === 0 ? (
                <EmptyLine>{t('admin.logs.security.empty')}</EmptyLine>
              ) : (
                <ul className="divide-y divide-v2-border text-sm">
                  {data.security.map((e) => (
                    <li
                      key={e.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <span className="flex items-center gap-2">
                        <Badge tone={SECURITY_TONE[e.type]}>
                          {t(`admin.logs.event.${e.type}`)}
                        </Badge>
                        <span className="text-xs">{e.email ?? e.admin ?? ''}</span>
                      </span>
                      <span className="flex items-center gap-2 text-xs text-v2-muted">
                        {!ip && <IpLink ip={e.ip} className="text-xs" />}
                        {formatTime(e.ts, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <Section title={t('admin.logs.actor.errors')}>
              {data.errors.length === 0 ? (
                <EmptyLine>{t('admin.logs.noErrors')}</EmptyLine>
              ) : (
                <ul className="divide-y divide-v2-border text-sm">
                  {data.errors.map((e) => (
                    <li key={e.fingerprint} className="py-2">
                      <Link
                        href={`/admin/logs/errors?fingerprint=${e.fingerprint}`}
                        className="line-clamp-2 font-medium hover:underline"
                      >
                        {e.message}
                      </Link>
                      <p className="text-xs text-v2-muted">
                        {t(`admin.logs.source.${e.source}`)} ·{' '}
                        {t('admin.logs.times', { count: e.count })} · {e.route ?? e.page ?? ''} ·{' '}
                        {formatAgo(e.lastSeen, locale)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>

          <Section title={t('admin.logs.actor.recent')}>
            {data.recent.length === 0 ? (
              <EmptyLine>{t('admin.logs.empty')}</EmptyLine>
            ) : (
              <ul className="divide-y divide-v2-border text-sm">
                {data.recent.map((r) => (
                  <li
                    key={r.id}
                    className="grid items-center gap-2 py-1.5 sm:grid-cols-[150px_1fr_auto_auto]"
                  >
                    <span className="tabular-nums text-xs text-v2-muted">
                      {formatTime(r.ts, locale)}
                    </span>
                    <span className="min-w-0 truncate" title={r.path}>
                      <MethodTag method={r.method} />
                      <span className="font-mono text-xs">{r.path}</span>
                    </span>
                    <StatusBadge status={r.status} />
                    <span className="text-right text-xs tabular-nums text-v2-muted">
                      {formatMs(r.durationMs)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      )}
    </div>
  );
}
