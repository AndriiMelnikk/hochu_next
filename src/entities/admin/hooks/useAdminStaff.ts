'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminAuthService, adminStaffService } from '../services/adminStaffService';
import { hasAnyPermission, hasPermission } from '../lib/can';
import { adminRolesService } from '../services/adminRolesService';
import { useAdminPreviewStore } from '../store/adminPreviewStore';
import type { StaffPermission, StaffRole } from '../types/admin';

export const ADMIN_ME_KEY = ['admin', 'me'] as const;
const STAFF_KEY = ['admin', 'staff'] as const;

/** Справжній співробітник, що увійшов (роль і права приходять з бекенду). */
export function useAdminMe({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: ADMIN_ME_KEY,
    queryFn: adminAuthService.me,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

const ROLES_KEY = ['admin', 'roles'] as const;
const NO_PERMISSIONS: StaffPermission[] = [];

/** Ролі з бекенду; доступні тим, хто керує командою або ролями. */
export function useAdminRoles({ enabled = true }: { enabled?: boolean } = {}) {
  const { data: me } = useAdminMe();
  const allowed = hasAnyPermission(me?.permissions, ['staff.manage', 'roles.manage']);
  return useQuery({
    enabled: enabled && allowed,
    queryKey: ROLES_KEY,
    queryFn: adminRolesService.list,
    staleTime: 60 * 1000,
  });
}

export function useRoleMutations() {
  const qc = useQueryClient();
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ROLES_KEY });
    void qc.invalidateQueries({ queryKey: ADMIN_ME_KEY });
  };
  return {
    create: useMutation({ mutationFn: adminRolesService.create, onSuccess: refresh }),
    update: useMutation({
      mutationFn: (v: { id: string; patch: Parameters<typeof adminRolesService.update>[1] }) =>
        adminRolesService.update(v.id, v.patch),
      onSuccess: refresh,
    }),
    remove: useMutation({ mutationFn: adminRolesService.remove, onSuccess: refresh }),
  };
}

/**
 * Роль, за якою будується меню: справжня або вибрана для перегляду (лише адмін).
 * Поки профіль не завантажено, повертається порожній ключ (жодних прав).
 */
export function useAdminRole(): StaffRole {
  const { data: me } = useAdminMe();
  const preview = useAdminPreviewStore((s) => s.previewRole);
  if (me?.role === 'admin' && preview) return preview;
  return me?.role ?? '';
}

/** Права, за якими будується інтерфейс (з урахуванням перегляду очима іншої ролі). */
export function useAdminPermissions(): StaffPermission[] {
  const { data: me } = useAdminMe();
  const preview = useAdminPreviewStore((s) => s.previewRole);
  const previewing = me?.role === 'admin' && Boolean(preview) && preview !== me.role;
  const { data: roles } = useAdminRoles({ enabled: previewing });
  if (previewing)
    return roles?.results.find((r) => r.key === preview)?.permissions ?? NO_PERMISSIONS;
  return me?.permissions ?? NO_PERMISSIONS;
}

/** Назва ролі для показу: зі списку ролей, для себе — з профілю. */
export function useRoleName(): (key: StaffRole) => string {
  const { data: me } = useAdminMe();
  const { data: roles } = useAdminRoles();
  return (key) =>
    roles?.results.find((r) => r.key === key)?.name ??
    (key === me?.role ? me.roleName : undefined) ??
    key;
}

export function useCanDo(permission: StaffPermission): boolean {
  return hasPermission(useAdminPermissions(), permission);
}

export function useAdminStaff() {
  return useQuery({ queryKey: STAFF_KEY, queryFn: adminStaffService.list });
}

export function useStaffMutations() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: STAFF_KEY });
  return {
    create: useMutation({ mutationFn: adminStaffService.create, onSuccess: refresh }),
    update: useMutation({
      mutationFn: (v: { id: string; patch: Parameters<typeof adminStaffService.update>[1] }) =>
        adminStaffService.update(v.id, v.patch),
      onSuccess: refresh,
    }),
    resetPassword: useMutation({
      mutationFn: (v: { id: string; password: string }) =>
        adminStaffService.resetPassword(v.id, v.password),
    }),
    changeOwnPassword: useMutation({ mutationFn: adminAuthService.changePassword }),
  };
}
