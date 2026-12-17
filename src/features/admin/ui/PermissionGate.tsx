'use client';

import { hasPermission, useAdminPermissions, type StaffPermission } from '@/entities/admin';
import type { ReactNode } from 'react';

interface PermissionGateProps {
  permission: StaffPermission;
  children: ReactNode;
}

export function PermissionGate({ permission, children }: PermissionGateProps) {
  const permissions = useAdminPermissions();
  if (!hasPermission(permissions, permission)) return null;
  return <>{children}</>;
}
