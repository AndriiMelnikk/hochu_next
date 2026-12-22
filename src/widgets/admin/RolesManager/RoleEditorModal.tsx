'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useLingui } from '@lingui/react';
import {
  PERMISSION_GROUPS,
  useRoleMutations,
  type IAdminRole,
  type StaffPermission,
} from '@/entities/admin';
import { getAdminErrorMessage } from '@/features/admin';
import {
  Button,
  CheckboxField,
  Input,
  Label,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  Textarea,
} from '@/ui-v2';

const KEY_RE = /^[a-z][a-z0-9_-]{1,31}$/;

/** Створення (role = null) або редагування ролі. Монтується заново для кожного відкриття. */
export function RoleEditorModal({
  open,
  role,
  onOpenChange,
}: {
  open: boolean;
  role: IAdminRole | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { i18n } = useLingui();
  const t = (id: string) => i18n._(id);
  const { create, update } = useRoleMutations();
  const [key, setKey] = useState(role?.key ?? '');
  const [name, setName] = useState(role?.name ?? '');
  const [description, setDescription] = useState(role?.description ?? '');
  const [permissions, setPermissions] = useState<StaffPermission[]>(role?.permissions ?? []);
  const [error, setError] = useState<string | null>(null);
  const pending = create.isPending || update.isPending;

  const toggle = (permission: StaffPermission, checked: boolean) =>
    setPermissions((prev) =>
      checked ? [...prev, permission] : prev.filter((p) => p !== permission),
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role && !KEY_RE.test(key.trim())) return setError(t('admin.rolesPage.keyInvalid'));
    if (name.trim().length < 2) return setError(t('admin.rolesPage.nameRequired'));
    setError(null);
    try {
      if (role) {
        await update.mutateAsync({
          id: role.id,
          patch: { name: name.trim(), description: description.trim(), permissions },
        });
      } else {
        await create.mutateAsync({
          key: key.trim(),
          name: name.trim(),
          description: description.trim(),
          permissions,
        });
      }
      toast.success(t('admin.rolesPage.saved'));
      onOpenChange(false);
    } catch (err) {
      setError(getAdminErrorMessage(err, t));
    }
  };

  return (
    <Modal open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <ModalContent className="max-w-[560px]">
        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <ModalHeader>
            <ModalTitle>
              {role ? t('admin.rolesPage.editTitle') : t('admin.rolesPage.createTitle')}
            </ModalTitle>
          </ModalHeader>
          <ModalBody className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="role-name">{t('admin.rolesPage.name')}</Label>
                <Input id="role-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role-key">{t('admin.rolesPage.key')}</Label>
                <Input
                  id="role-key"
                  autoComplete="off"
                  value={key}
                  disabled={Boolean(role)}
                  placeholder="support"
                  onChange={(e) => setKey(e.target.value.toLowerCase())}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-description">{t('admin.rolesPage.description')}</Label>
              <Textarea
                id="role-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-3">
              <Label>{t('admin.rolesPage.permissions')}</Label>
              {PERMISSION_GROUPS.map((group) => (
                <fieldset key={group.key} className="rounded-v2-md border border-v2-border p-3">
                  <legend className="px-1 text-xs font-semibold uppercase text-v2-muted">
                    {t(`admin.nav.group.${group.key}`)}
                  </legend>
                  {group.permissions.map((permission) => (
                    <CheckboxField
                      key={permission}
                      className="py-1.5"
                      label={t(`admin.permission.${permission}`)}
                      checked={permissions.includes(permission)}
                      onCheckedChange={(checked) => toggle(permission, checked === true)}
                    />
                  ))}
                </fieldset>
              ))}
            </div>
            <p role="alert" className="min-h-5 text-sm text-v2-danger">
              {error}
            </p>
          </ModalBody>
          <ModalFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              {t('admin.password.cancel')}
            </Button>
            <Button type="submit" loading={pending}>
              {t('admin.rolesPage.save')}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
