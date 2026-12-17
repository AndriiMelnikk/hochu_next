'use client';

import { useState } from 'react';
import { Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import {
  ALL_STAFF_PERMISSIONS,
  useAdminRoles,
  useRoleMutations,
  type IAdminRole,
} from '@/entities/admin';
import { getAdminErrorMessage } from '@/features/admin';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  ErrorState,
  Heading,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/ui-v2';
import { RoleEditorModal } from './RoleEditorModal';

export function RolesManager() {
  const { i18n } = useLingui();
  const t = (id: string, v?: Record<string, string | number>) => i18n._(id, v);
  const { data, isLoading, isError, refetch } = useAdminRoles();
  const { remove } = useRoleMutations();
  const [editing, setEditing] = useState<IAdminRole | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleting, setDeleting] = useState<IAdminRole | null>(null);

  const openEditor = (role: IAdminRole | null) => {
    setEditing(role);
    setEditorOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      toast.success(t('admin.rolesPage.deleted'));
    } catch (e) {
      toast.error(getAdminErrorMessage(e, (id) => t(id)));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Heading level="title" as="h1">
            {t('admin.rolesPage.title')}
          </Heading>
          <p className="mt-1 text-v2-muted">{t('admin.rolesPage.subtitle')}</p>
        </div>
        <Button onClick={() => openEditor(null)}>
          <Plus />
          {t('admin.rolesPage.create')}
        </Button>
      </header>

      {isError ? (
        <div className="flex flex-col items-center gap-3">
          <ErrorState message={t('admin.error.generic')} />
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            {t('admin.error.retry')}
          </Button>
        </div>
      ) : isLoading ? (
        <p className="py-12 text-center text-v2-muted">{t('admin.requests.loading')}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.rolesPage.name')}</TableHead>
              <TableHead>{t('admin.rolesPage.permissions')}</TableHead>
              <TableHead>{t('admin.rolesPage.staffCount')}</TableHead>
              <TableHead>{t('admin.staff.table.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(data?.results ?? []).map((role) => (
              <TableRow key={role.id}>
                <TableCell>
                  <span className="font-medium">{role.name}</span>
                  {role.isSystem && (
                    <Badge tone="info" className="ml-2">
                      <Lock className="mr-1 size-3" />
                      {t('admin.rolesPage.system')}
                    </Badge>
                  )}
                  <span className="block text-sm text-v2-muted">{role.key}</span>
                  {role.description && (
                    <span className="block text-sm text-v2-muted">{role.description}</span>
                  )}
                </TableCell>
                <TableCell>
                  {role.isSystem ? (
                    <span className="text-sm">{t('admin.rolesPage.allPermissions')}</span>
                  ) : role.permissions.length === 0 ? (
                    <span className="text-sm text-v2-muted">
                      {t('admin.rolesPage.noPermissions')}
                    </span>
                  ) : (
                    <div className="flex max-w-md flex-wrap gap-1.5">
                      {ALL_STAFF_PERMISSIONS.filter((p) => role.permissions.includes(p)).map(
                        (p) => (
                          <Badge key={p} tone="neutral">
                            {t(`admin.permission.${p}`)}
                          </Badge>
                        ),
                      )}
                    </div>
                  )}
                </TableCell>
                <TableCell className="tabular-nums">{role.staffCount}</TableCell>
                <TableCell>
                  {!role.isSystem && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        shape="circle"
                        aria-label={t('admin.rolesPage.editTitle')}
                        onClick={() => openEditor(role)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        shape="circle"
                        aria-label={t('admin.rolesPage.delete')}
                        disabled={role.staffCount > 0}
                        title={role.staffCount > 0 ? t('admin.rolesPage.inUse') : undefined}
                        onClick={() => setDeleting(role)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {editorOpen && (
        <RoleEditorModal
          key={editing?.id ?? 'new'}
          open
          role={editing}
          onOpenChange={setEditorOpen}
        />
      )}

      <AlertDialog open={Boolean(deleting)} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('admin.rolesPage.deleteTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('admin.rolesPage.deleteDescription', { name: deleting?.name ?? '' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('admin.password.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDelete()}>
              {t('admin.rolesPage.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
