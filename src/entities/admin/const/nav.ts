import type { StaffPermission } from '../types/admin';

export interface IAdminNavItem {
  id: string;
  href: string;
  labelKey: string;
  permission: StaffPermission;
  group: 'analytics' | 'moderation' | 'content' | 'system' | 'staff';
  /**
   * Джерело даних розділу: `true` — повністю заглушка (сторінка неактивна, сіра),
   * `'auto'` — розділ сам визначає, чи прийшли дані з бекенду (fallback на mock).
   * Коли розділ підключено до API — видаліть прапорець.
   */
  mock?: true | 'auto';
}

export const ADMIN_NAV_ITEMS: IAdminNavItem[] = [
  {
    id: 'analytics',
    href: '/admin/analytics',
    labelKey: 'admin.nav.analytics',
    permission: 'analytics.view',
    group: 'analytics',
  },
  {
    id: 'traffic',
    href: '/admin/analytics/traffic',
    labelKey: 'admin.nav.traffic',
    permission: 'analytics.traffic',
    group: 'analytics',
  },
  {
    id: 'requests',
    href: '/admin/moderation/requests',
    labelKey: 'admin.nav.requests',
    permission: 'moderation.requests',
    group: 'moderation',
  },
  {
    id: 'proposals',
    href: '/admin/moderation/proposals',
    labelKey: 'admin.nav.proposals',
    permission: 'moderation.proposals',
    group: 'moderation',
  },
  {
    id: 'reports',
    href: '/admin/moderation/reports',
    labelKey: 'admin.nav.reports',
    permission: 'moderation.reports',
    group: 'moderation',
  },
  {
    id: 'users',
    href: '/admin/moderation/users',
    labelKey: 'admin.nav.users',
    permission: 'users.block',
    group: 'moderation',
  },
  {
    id: 'blog',
    href: '/admin/content/blog',
    labelKey: 'admin.nav.blog',
    permission: 'content.blog',
    group: 'content',
    mock: true,
  },
  {
    id: 'pricing',
    href: '/admin/content/pricing',
    labelKey: 'admin.nav.pricing',
    permission: 'content.pricing',
    group: 'content',
    mock: true,
  },
  {
    id: 'pages',
    href: '/admin/content/pages',
    labelKey: 'admin.nav.pages',
    permission: 'content.pages',
    group: 'content',
    mock: true,
  },
  {
    id: 'logs',
    href: '/admin/logs',
    labelKey: 'admin.nav.logs',
    permission: 'logs.view',
    group: 'system',
  },
  {
    id: 'logs-requests',
    href: '/admin/logs/requests',
    labelKey: 'admin.nav.logsRequests',
    permission: 'logs.view',
    group: 'system',
  },
  {
    id: 'logs-errors',
    href: '/admin/logs/errors',
    labelKey: 'admin.nav.logsErrors',
    permission: 'logs.view',
    group: 'system',
  },
  {
    id: 'logs-security',
    href: '/admin/logs/security',
    labelKey: 'admin.nav.logsSecurity',
    permission: 'logs.view',
    group: 'system',
  },
  {
    id: 'staff',
    href: '/admin/staff',
    labelKey: 'admin.nav.staff',
    permission: 'staff.manage',
    group: 'staff',
  },
  {
    id: 'roles',
    href: '/admin/roles',
    labelKey: 'admin.nav.roles',
    permission: 'roles.manage',
    group: 'staff',
  },
];

export const ADMIN_NAV_GROUP_KEYS: Record<IAdminNavItem['group'], string> = {
  analytics: 'admin.nav.group.analytics',
  moderation: 'admin.nav.group.moderation',
  content: 'admin.nav.group.content',
  system: 'admin.nav.group.system',
  staff: 'admin.nav.group.staff',
};

/** Розділи, у яких вкладені сторінки — окремі пункти меню (а не підсторінки самого розділу). */
const SECTION_ROOTS = new Set(['/admin/analytics', '/admin/logs']);

/** Чи активний пункт меню для поточного шляху (без локалі). */
export function isAdminNavActive(href: string, currentPath: string): boolean {
  if (currentPath === href) return true;
  return !SECTION_ROOTS.has(href) && currentPath.startsWith(`${href}/`);
}
