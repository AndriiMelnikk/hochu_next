import type { StaffPermission } from '../types/admin';

export function hasPermission(
  permissions: readonly StaffPermission[] | undefined,
  permission: StaffPermission,
): boolean {
  return permissions?.includes(permission) ?? false;
}

export function hasAnyPermission(
  permissions: readonly StaffPermission[] | undefined,
  required: StaffPermission[],
): boolean {
  return required.some((permission) => hasPermission(permissions, permission));
}
