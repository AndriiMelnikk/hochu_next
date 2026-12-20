/** Ключ ролі з бекенду (`admin` — системна роль з усіма правами). */
export type StaffRole = string;

export type StaffPermission =
  | 'moderation.requests'
  | 'moderation.proposals'
  | 'moderation.reports'
  | 'users.block'
  | 'content.blog'
  | 'content.pricing'
  | 'content.pages'
  | 'analytics.view'
  | 'analytics.traffic'
  | 'logs.view'
  | 'staff.manage'
  | 'roles.manage';

export type AnalyticsRange = '7d' | '30d' | '90d';

export interface IProductCounter {
  /** За вибраний період. */
  current: number;
  /** За такий самий попередній період. */
  previous: number;
}

export interface IProductPoint {
  /** YYYY-MM-DD */
  date: string;
  users: number;
  requests: number;
  proposals: number;
}

export interface IProductCategoryShare {
  /** 'other' — решта категорій одним рядком; null — запити без категорії. */
  id: string | null;
  title: { uk: string; en: string } | null;
  count: number;
}

/** Продуктові показники з бази (бекенд: GET admin/analytics). */
export interface IProductAnalytics {
  range: AnalyticsRange;
  totals: {
    users: number;
    buyers: number;
    sellers: number;
    activeRequests: number;
    activeWithoutProposals: number;
    proposals: number;
  };
  period: {
    users: IProductCounter;
    requests: IProductCounter;
    proposals: IProductCounter;
  };
  series: IProductPoint[];
  categories: IProductCategoryShare[];
  generatedAt: string;
}

export interface ITrafficPoint {
  /** YYYY-MM-DD */
  date: string;
  visitors: number;
  pageviews: number;
}

export interface ITrafficBreakdownRow {
  label: string;
  value: number;
}

/** Звіт з Google Analytics 4 (бекенд кешує його на 5 хв). */
export interface ITrafficAnalytics {
  configured: true;
  range: AnalyticsRange;
  visitors: number;
  pageviews: number;
  sessions: number;
  onlineNow: number;
  series: ITrafficPoint[];
  sources: ITrafficBreakdownRow[];
  devices: ITrafficBreakdownRow[];
  countries: ITrafficBreakdownRow[];
  topPaths: ITrafficBreakdownRow[];
  generatedAt: string;
}

export type TrafficAnalyticsResponse = ITrafficAnalytics | { configured: false };

export type ModerationStatus = 'pending' | 'active' | 'rejected';
export type ModerationFilter = ModerationStatus | 'all';

export interface IModerationLogEntry {
  action: 'approved' | 'rejected';
  reason?: string;
  by: string;
  at: string;
}

/** Запит покупця в черзі модерації (відповідь `GET /admin/requests`). */
export interface IModerationRequest {
  id: string;
  title: string;
  description: string;
  budgetMin?: number;
  budgetMax: number;
  urgency: number;
  location?: string;
  images: string[];
  status: ModerationStatus;
  createdAt: string;
  moderatedAt: string | null;
  moderatedBy: string | null;
  rejectionReason: string | null;
  buyer: { id: string; name: string; email: string | null } | null;
  category: { id: string; title: string } | null;
  /** Є лише у відповіді `GET /admin/requests/:id`. */
  moderationLog?: IModerationLogEntry[];
}

export interface IModerationList {
  count: number;
  page: number;
  pageSize: number;
  counts: Record<ModerationStatus, number>;
  results: IModerationRequest[];
}

export interface IBulkModerationResult {
  succeeded: string[];
  failed: { id: string; error: string }[];
}

export interface IPagedList<T, C> {
  count: number;
  page: number;
  pageSize: number;
  counts: C;
  results: T[];
}

export type ProposalVisibilityFilter = 'visible' | 'hidden' | 'all';

export interface IProposalModerationLogEntry {
  action: 'hidden' | 'restored';
  reason?: string;
  by: string;
  at: string;
}

/** Пропозиція продавця (відповідь `GET /admin/proposals`). */
export interface IAdminProposal {
  id: string;
  title: string;
  price: number;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'withdrawn';
  hidden: boolean;
  moderationReason: string | null;
  moderatedBy: string | null;
  moderatedAt: string | null;
  createdAt: string;
  reportsCount: number;
  seller: {
    profileId: string;
    accountId: string | null;
    name: string;
    email: string | null;
  } | null;
  request: { id: string; title: string } | null;
  /** Є лише у відповіді `GET /admin/proposals/:id`. */
  description?: string;
  estimatedTime?: number;
  warranty?: number | null;
  itemCondition?: string | null;
  images?: string[];
  moderationLog?: IProposalModerationLogEntry[];
}

export type IAdminProposalList = IPagedList<IAdminProposal, { visible: number; hidden: number }>;

export type UserFilter = 'all' | 'reported' | 'blocked';
export type BlockDuration = '24h' | '7d' | '30d' | 'permanent';

export interface IAdminUserProfile {
  id: string;
  type: 'buyer' | 'seller';
  name: string;
  avatar: string | null;
  rating: number;
  completedDeals: number;
  blocked: boolean;
  blockedUntil: string | null;
  blockReason: string | null;
  blockedAt: string | null;
  blockedBy: string | null;
}

/** Акаунт користувача сайту (відповідь `GET /admin/users`). */
export interface IAdminUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  status: 'active' | 'blocked';
  blockedUntil: string | null;
  blockReason: string | null;
  reports: number;
  profiles: IAdminUserProfile[];
}

export interface IAdminUserDetail extends IAdminUser {
  stats: { requests: number; proposals: number };
  recentRequests: { id: string; title: string; status: string; createdAt: string }[];
  recentProposals: {
    id: string;
    title: string;
    price: number;
    status: string;
    hidden: boolean;
    requestId: string;
    createdAt: string;
  }[];
}

export type IAdminUserList = IPagedList<IAdminUser, { reported: number; blocked: number }>;

export type ReportStatusFilter = 'pending' | 'resolved' | 'rejected' | 'all';
export type ReportTargetType = 'request' | 'proposal' | 'user' | 'discussion';

/** Скарга (відповідь `GET /admin/reports`). */
export interface IAdminReport {
  id: string;
  reason: string;
  details: string | null;
  status: 'pending' | 'resolved' | 'rejected';
  createdAt: string;
  resolvedBy: string | null;
  resolvedAt: string | null;
  resolutionNote: string | null;
  reporter: { accountId: string; email: string | null };
  target: {
    type: ReportTargetType;
    id: string;
    title: string;
    status: string | null;
    hidden: boolean;
    requestId: string | null;
    owner: { accountId: string; name: string; email: string | null } | null;
    exists: boolean;
  };
}

export type IAdminReportList = IPagedList<
  IAdminReport,
  { pending: number; resolved: number; rejected: number }
>;

export type IAdminBlogPost = IAdminContentItem;

export type AdminPricingPeriod = 'month' | 'year';

export interface IAdminPricingPlan {
  id: string;
  name: string;
  /** Ціна числом у рядку ('0' — безкоштовно). */
  price: string;
  period: AdminPricingPeriod;
  description: string;
  /** Перелік можливостей тарифу. */
  features: string[];
  isActive: boolean;
}

export type AdminPricingPlanInput = Omit<IAdminPricingPlan, 'id'>;

export type AdminPageStatus = 'draft' | 'published';

/** Спільна форма для сторінок і статей блогу. */
export interface IAdminContentItem {
  id: string;
  slug: string;
  title: string;
  status: AdminPageStatus;
  /** Основний текст (Markdown / простий текст). */
  content: string;
  metaDescription: string;
  /** ISO-дата (YYYY-MM-DD). */
  updatedAt: string;
}

export type IAdminInfoPage = IAdminContentItem;

export type AdminInfoPageInput = Pick<
  IAdminContentItem,
  'slug' | 'title' | 'status' | 'content' | 'metaDescription'
>;

/** Співробітник адмінки (відповідь `GET /admin/staff`). */
export interface IAdminStaffMember {
  id: string;
  login: string;
  name: string;
  role: StaffRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  createdBy: string | null;
}

/** Поточний співробітник (відповідь `GET /admin/auth/me`). */
export interface IAdminMe {
  id: string;
  login: string;
  name: string;
  role: StaffRole;
  roleName: string;
  permissions: StaffPermission[];
}

export interface AdminStaffInput {
  login: string;
  name?: string;
  password: string;
  role: StaffRole;
}

/** Роль персоналу (відповідь `GET /admin/roles`). */
export interface IAdminRole {
  id: string;
  key: StaffRole;
  name: string;
  description: string;
  permissions: StaffPermission[];
  isSystem: boolean;
  staffCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface IAdminRolesResult {
  count: number;
  results: IAdminRole[];
  permissions: StaffPermission[];
}

export interface AdminRoleInput {
  key: string;
  name: string;
  description?: string;
  permissions: StaffPermission[];
}
