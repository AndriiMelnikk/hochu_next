import type {
  IAdminBlogPost,
  IAdminInfoPage,
  IAdminPricingPlan,
  IAdminRequestSubscription,
  IModerationProposal,
  IModerationReport,
  IModerationUser,
  IProductAnalytics,
} from '../types/admin';

export const productAnalytics: IProductAnalytics = {
  kpi: {
    totalUsers: 1247,
    activeRequests: 89,
    totalProposals: 456,
    revenue: '124,580',
    growth: '+15.3%',
  },
  registrations: {
    '7d': [
      { date: 'Mon', count: 12 },
      { date: 'Tue', count: 18 },
      { date: 'Wed', count: 15 },
      { date: 'Thu', count: 22 },
      { date: 'Fri', count: 19 },
      { date: 'Sat', count: 9 },
      { date: 'Sun', count: 11 },
    ],
    '30d': [
      { date: 'W1', count: 78 },
      { date: 'W2', count: 92 },
      { date: 'W3', count: 85 },
      { date: 'W4', count: 101 },
    ],
    '90d': [
      { date: 'M1', count: 310 },
      { date: 'M2', count: 356 },
      { date: 'M3', count: 402 },
    ],
  },
  categories: [
    { name: 'Web', value: 34 },
    { name: 'Design', value: 22 },
    { name: 'Marketing', value: 18 },
    { name: 'Other', value: 26 },
  ],
};

export const moderationProposals: IModerationProposal[] = [
  {
    id: '1',
    requestId: '1',
    author: 'Олексій Шевченко',
    price: '5000',
    date: '2024-03-15 15:45',
    status: 'pending',
  },
  {
    id: '2',
    requestId: '2',
    author: 'Дмитро Іваненко',
    price: '3200',
    date: '2024-03-15 12:10',
    status: 'pending',
  },
];

export const moderationReports: IModerationReport[] = [
  {
    id: '1',
    targetType: 'user',
    targetLabel: 'Сергій Бондаренко',
    reporter: 'Анна Литвин',
    reason: 'Порушення правил спілкування',
    date: '2024-03-15 11:20',
    status: 'open',
  },
  {
    id: '2',
    targetType: 'request',
    targetLabel: '#42 — Копіювання чужого ТЗ',
    reporter: 'Ігор Савченко',
    reason: 'Підозра на шахрайство',
    date: '2024-03-14 09:40',
    status: 'open',
  },
];

export const moderationUsers: IModerationUser[] = [
  {
    id: '1',
    name: 'Сергій Бондаренко',
    email: 'sergiy@example.com',
    reason: 'Порушення правил спілкування',
    reports: 3,
    status: 'active',
  },
  {
    id: '2',
    name: 'Василь Кравчук',
    email: 'vasyl@example.com',
    reason: 'Спам у пропозиціях',
    reports: 5,
    status: 'blocked',
  },
];

export const adminBlogPosts: IAdminBlogPost[] = [
  {
    id: '1',
    slug: 'iak-skladaty-zapyt',
    title: 'Як правильно скласти запит',
    status: 'published',
    content: 'Опишіть товар, бюджет і місто. Додайте фото, щоб продавці швидше зорієнтувались.',
    metaDescription: 'Покрокова інструкція, як скласти запит, на який відповідатимуть охоче.',
    updatedAt: '2024-03-10',
  },
  {
    id: '2',
    slug: 'gaid-dlia-vykonavtsiv',
    title: 'Гайд для виконавців',
    status: 'draft',
    content: '',
    metaDescription: '',
    updatedAt: '2024-03-14',
  },
];

export const adminPricingPlans: IAdminPricingPlan[] = [
  {
    id: '1',
    name: 'Free',
    price: '0',
    period: 'month',
    description: 'Для знайомства з платформою',
    features: ['До 3 активних запитів', 'Базова підтримка'],
    isActive: true,
  },
  {
    id: '2',
    name: 'Pro',
    price: '499',
    period: 'month',
    description: 'Для постійних продавців',
    features: ['Необмежені пропозиції', 'Пріоритет у видачі', 'Сповіщення в Telegram'],
    isActive: true,
  },
  {
    id: '3',
    name: 'Business',
    price: '1499',
    period: 'month',
    description: 'Для команд і магазинів',
    features: ['Усе з Pro', 'Кілька користувачів', 'Аналітика'],
    isActive: false,
  },
];

export const adminInfoPages: IAdminInfoPage[] = [
  {
    id: '1',
    slug: 'about',
    title: 'Про нас',
    status: 'published',
    content: 'Shukayu — платформа, де покупці розміщують запити, а продавці пропонують ціни.',
    metaDescription: 'Дізнайтесь, як працює Shukayu і хто за нею стоїть.',
    updatedAt: '2024-02-20',
  },
  {
    id: '2',
    slug: 'terms',
    title: 'Умови використання',
    status: 'published',
    content: 'Користуючись сервісом, ви погоджуєтесь з цими умовами.',
    metaDescription: 'Умови використання платформи Shukayu.',
    updatedAt: '2024-02-18',
  },
  {
    id: '3',
    slug: 'privacy',
    title: 'Політика конфіденційності',
    status: 'published',
    content: 'Ми збираємо лише ті дані, які потрібні для роботи сервісу.',
    metaDescription: 'Як Shukayu збирає та захищає ваші дані.',
    updatedAt: '2024-02-18',
  },
  {
    id: '4',
    slug: 'safety-tips',
    title: 'Поради з безпечних угод',
    status: 'draft',
    content: '',
    metaDescription: '',
    updatedAt: '2024-02-10',
  },
];

export const adminRequestSubscriptions: IAdminRequestSubscription[] = [
  {
    id: 'sub-1',
    sellerProfileId: 'seller-101',
    sellerName: 'WebCraft Studio',
    accountId: 'acc-101',
    accountEmail: 'craft@example.com',
    categories: ['Web', 'Design'],
    location: 'Київ',
    budgetMin: 5000,
    budgetMax: 25000,
    enabled: true,
    channels: ['in_app', 'email', 'telegram'],
    telegramLinked: true,
    createdAt: '2024-03-10',
  },
  {
    id: 'sub-2',
    sellerProfileId: 'seller-204',
    sellerName: 'MarketPro',
    accountId: 'acc-204',
    accountEmail: 'market@example.com',
    categories: ['Marketing'],
    location: null,
    budgetMin: null,
    budgetMax: 10000,
    enabled: true,
    channels: ['in_app', 'email'],
    telegramLinked: false,
    createdAt: '2024-03-12',
  },
  {
    id: 'sub-3',
    sellerProfileId: 'seller-318',
    sellerName: 'DevNova',
    accountId: 'acc-318',
    accountEmail: 'dev@example.com',
    categories: ['Web'],
    location: 'Львів',
    budgetMin: 15000,
    budgetMax: null,
    enabled: false,
    channels: ['telegram'],
    telegramLinked: true,
    createdAt: '2024-03-15',
  },
];

export const adminMockData = {
  productAnalytics,
  moderationProposals,
  moderationReports,
  moderationUsers,
  adminBlogPosts,
  adminPricingPlans,
  adminInfoPages,
  adminRequestSubscriptions,
} as const;
