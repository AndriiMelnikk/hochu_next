'use client';

import { useState } from 'react';
import { Eye } from 'lucide-react';
import { useLingui } from '@lingui/react';
import { useAdminUsers, type UserFilter } from '@/entities/admin';
import { BlockUserActions, PermissionGate } from '@/features/admin';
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
import { UserDetailModal } from './UserDetailModal';

const PAGE_SIZE = 20;
const FILTERS: UserFilter[] = ['all', 'reported', 'blocked'];

export function ModerationUsers() {
  const { i18n } = useLingui();
  const t = (id: string, v?: Record<string, string | number>) => i18n._(id, v);
  const locale = i18n.locale;
  const [filter, setFilter] = useState<UserFilter>('all');
  const [detailId, setDetailId] = useState<string | null>(null);
  const { page, setPage, searchInput, changeSearch, q } = usePagedSearch();
  const { data, isLoading, isError, isFetching, refetch } = useAdminUsers({
    filter,
    q,
    page,
    pageSize: PAGE_SIZE,
  });
  const items = data?.results ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / PAGE_SIZE));

  const tabLabel = (f: UserFilter) => {
    const base = t(`admin.users.filter.${f}`);
    return f !== 'all' && data ? `${base} (${data.counts[f]})` : base;
  };

  return (
    <section className="space-y-6">
      <header>
        <Heading level="title" as="h1">
          {t('admin.users.title')}
        </Heading>
        <p className="mt-1 text-v2-muted">{t('admin.users.description')}</p>
      </header>
      <div className="space-y-4">
        <Tabs
          value={filter}
          onValueChange={(v) => {
            setFilter(v as UserFilter);
            setPage(1);
          }}
        >
          <TabsList className="overflow-x-auto">
            {FILTERS.map((f) => (
              <TabsTrigger key={f} value={f}>
                {tabLabel(f)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Input
          search
          value={searchInput}
          onChange={(e) => changeSearch(e.target.value)}
          placeholder={t('admin.users.searchPlaceholder')}
        />
        <ListState
          isError={isError}
          isLoading={isLoading}
          isFetching={isFetching}
          isEmpty={items.length === 0}
          emptyText={t('admin.empty.users')}
          onRetry={() => void refetch()}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('admin.users.table.name')}</TableHead>
                <TableHead>{t('admin.users.table.profiles')}</TableHead>
                <TableHead>{t('admin.users.table.reports')}</TableHead>
                <TableHead>{t('admin.users.table.status')}</TableHead>
                <TableHead>{t('admin.users.table.registered')}</TableHead>
                <TableHead>{t('admin.users.table.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <span className="font-medium">{user.name || '—'}</span>
                    <span className="block text-sm text-v2-muted">{user.email}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.profiles.map((p) => (
                        <Badge key={p.id} tone={p.type === 'seller' ? 'info' : 'neutral'}>
                          {t(`admin.users.profile.${p.type}`)}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.reports > 0 ? (
                      <Badge tone="warning">{user.reports}</Badge>
                    ) : (
                      <span className="text-v2-muted">0</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge tone={user.status === 'blocked' ? 'danger' : 'success'}>
                      {t(`admin.users.status.${user.status}`)}
                    </Badge>
                    {user.status === 'blocked' && (
                      <span className="mt-1 block text-xs text-v2-muted">
                        {user.blockedUntil
                          ? t('admin.users.until', {
                              date: formatDateTime(user.blockedUntil, locale),
                            })
                          : t('admin.users.blockedForever')}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDateTime(user.createdAt, locale)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        shape="circle"
                        aria-label={t('admin.actions.view')}
                        onClick={() => setDetailId(user.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <PermissionGate permission="users.block">
                        <BlockUserActions
                          accountId={user.id}
                          userName={user.name || user.email}
                          status={user.status}
                        />
                      </PermissionGate>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListState>
      </div>
      <UserDetailModal userId={detailId} onClose={() => setDetailId(null)} />
    </section>
  );
}
