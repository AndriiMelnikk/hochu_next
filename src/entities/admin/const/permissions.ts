import type { StaffPermission } from '../types/admin';

export const SYSTEM_ADMIN_ROLE = 'admin';

/** Права, згруповані для редактора ролей (порядок = порядок показу). */
export const PERMISSION_GROUPS: { key: string; permissions: StaffPermission[] }[] = [
  {
    key: 'moderation',
    permissions: [
      'moderation.requests',
      'moderation.proposals',
      'moderation.reports',
      'users.block',
    ],
  },
  { key: 'content', permissions: ['content.blog', 'content.pricing', 'content.pages'] },
  { key: 'analytics', permissions: ['analytics.view', 'analytics.traffic'] },
  { key: 'system', permissions: ['logs.view'] },
  { key: 'staff', permissions: ['staff.manage', 'roles.manage'] },
];

export const ALL_STAFF_PERMISSIONS: StaffPermission[] = PERMISSION_GROUPS.flatMap(
  (g) => g.permissions,
);
