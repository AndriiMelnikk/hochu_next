# Дизайн-рев'ю фронтенду (грудень 2026)

Перевірено за [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines):
код (`src/`, 280 tsx-файлів) і живі сторінки у браузері (desktop + 375px) — головна, `/request`,
деталі запиту, `/login`, `/create`. Залогінені сторінки (dashboard) у браузері не дивились.

**Статус:** P0 (1–4) — зроблено (c042d26). P1: 5–6 (типографіка, `Container size`,
`PageHeader`) — зроблено (44df9ad); 7–9 (картка запиту, список, деталі) — зроблено
(983d73c); 10–11 (`AuthLayout`, помилки під полями без тостів) — зроблено (74d2075).
P2 (12–15: autocomplete, типи полів контактів, назви вкладок, вкладка в URL) — зроблено (bba1aba).
P3 (16–18: спільні формати дат і грошей, рядки через Lingui, видалено моки й залишки Vite) — зроблено.

Що вже зроблено добре і не потребує уваги: skip-link, `focus-visible` кільця в ui-v2,
`prefers-reduced-motion`, safe-area у хедері/шторках, `touch-action`, `overscroll-behavior` у
діалогах, `text-wrap: balance` на заголовках, `tabular-nums` у цифрах, немає `transition-all`,
`div onClick`, блокування зуму чи paste.

---

## P0 — логічні баги й оманливий контент

### 1. У рейтингу замовника в дужках показується XP, а не кількість відгуків
`src/features/requests/ui/RequestSidebar.tsx:117-119`
- **Що бачить користувач:** «☆☆☆☆☆ 0 (10)» — читається як «рейтинг 0 з 10 відгуків».
- **Чому погано:** вводить в оману щодо репутації покупця.
- **Як:** показувати `reviewsCount` (якщо бекенд віддає) або прибрати дужки. Якщо відгуків 0 —
  писати «Ще немає відгуків» замість порожніх зірок і «0».

### 2. Статичний текст «Цей користувач має гарну історію співпраці»
`RequestSidebar.tsx:128-130`, ключ `request.sidebar.buyerTrust`
- **Чому погано:** показується всім, навіть новачку з 0 угод і 0 рейтингом — це неправда.
- **Як:** або нейтральна порада («Перед угодою перегляньте відгуки…»), або показувати лише
  при `completedDeals > 0 && rating >= 4`.

### 3. Блоки без стану помилки — «вічне завантаження» або порожній блок
- `src/widgets/app/Categories/Categories.tsx:40,54` — тільки `isLoading`; при помилці лишається
  заголовок «Оберіть категорію» з порожнечею (відтворено: бекенд відповів CORS-помилкою).
- Так само без `isError`: `widgets/app/Reviews/ProfileReviews.tsx`,
  `features/proposals/ui/ContactSellerModal.tsx`, `features/auth/ui/ChangePasswordModal.tsx`,
  `widgets/app/NotificationSettings/NotificationSettingsContent.tsx`.
- **Чому погано:** користувач не знає, що сталося, і не може повторити.
- **Як:** у кожному блоці з запитом — `isError ? <ErrorState onRetry={refetch} /> : …`
  (`ErrorState` вже є в `ui-v2/components/state.tsx`). Блок категорій на головній краще взагалі
  рендерити на сервері (дані статичні): не буде спінера при кожному заході, CLS і краще для SEO.

### 4. Вкладка пропозицій крутить спінер, хоча відомо, що їх 0
`app/[locale]/request/[id]/RequestDetailContent.tsx:290-300`
- **Як:** якщо `request.pendingProposalsCount === 0` — одразу показувати порожній стан
  («Будьте першим, хто запропонує ціну» + CTA), без запиту/спінера.

---

## P1 — консистентність, відступи, розміри

### 5. Заголовки фіксованого розміру — на мобільному завеликі
`src/ui-v2/components/typography.tsx:10-12`: `display` 56px, `h1` 40px, `h2` 32px без брейкпоінтів.
- **Що видно:** на 375px «Знайдіть своїх клієнтів» займає 2 рядки по 40px, «Оберіть категорію» /
  «Останні запити» з'їдають пів екрана до контенту.
- **Як:** зробити шкалу адаптивною в одному місці:
  `h1: text-[28px] leading-9 md:text-[40px] md:leading-[48px]`,
  `h2: text-2xl md:text-[32px]`, `display: text-4xl md:text-[56px]`. Прибрати локальні
  перевизначення (`text-4xl md:text-5xl`, `text-6xl` тощо — h1 зараз має 5 різних розмірів).

### 6. Ширина й відступи сторінок — кожна сторінка по-своєму
- `Container` (1240px, `px-4 md:px-6`) перевизначається на кожній сторінці іншим `max-w`:
  blog `5xl`, proposal `7xl`, support `4xl`, create `2xl`; privacy/terms/contact/about взагалі
  без `Container` (сирий `max-w-4xl mx-auto`). `categories/page.tsx:47` дублює `max-w-[1240px]`.
- Вертикальні відступи теж різні: `pt-2`, `pt-4`, `py-8`, `pb-16`, `mt-16`, плюс `AppFrame`
  уже дає `pt-8 pb-12` (`ui-v2/layout/app-frame.tsx:38`) — подекуди відступ подвоюється.
- **Як:** ввести 3 ширини як пропси `Container size="narrow|default|wide"` (наприклад 720 / 960 /
  1240) і `PageHeader` (заголовок + підзаголовок + дії) з фіксованим нижнім відступом. Сторінки
  не задають власних `max-w`/`pt`.

### 7. Дві різні картки запиту для однієї сутності
`src/features/requests/ui/RequestCard.tsx:45` (`variant="row"` у `/request`) vs `card` на головній.
- Різне: розташування категорії (зверху бейдж vs знизу чип), дата (з годинником vs
  «Опубліковано …»), лічильник пропозицій.
- **Як:** лишити дві форми (сітка/список), але з однаковим порядком і стилем мети: категорія →
  заголовок → бюджет → місто → дата/пропозиції.

### 8. Список запитів занадто «розріджений»
`RequestCard.tsx:50` — `py-6 md:py-8` + плитка-заглушка з іконкою на кожному запиті без фото
(`RequestCard.tsx:102`).
- **Що видно:** на desktop вміщується ~3 запити на екран; праворуч колонка однакових сірих
  іконок. «Пропозицій: 0» і бейдж «Будьте першим» дублюють одне одне.
- **Як:** `py-4 md:py-5`; заглушку не показувати (фото тільки коли є); при 0 пропозицій
  показувати лише бейдж «Будьте першим», без «Пропозицій: 0».

### 9. Деталі запиту: одна інформація по 2–3 рази
- Бюджет/терміни — і в основній картці (`RequestDetailContent.tsx:187`), і в «Умовах запиту»
  в сайдбарі (`RequestSidebar.tsx:60-80`). Перегляди — 2 рази. Кількість пропозицій — 3 рази
  (шапка, вкладка, «Конкуренція»).
- На desktop мета-сітка з 4 колонок у вузькій картці переносить «до 4 000 грн.» і «Гнучко (не
  терміново)» на 2 рядки; на мобільному 4 рядки з іконками займають ~300px.
- Для гостя 3 однакові заклики: кнопка в сайдбарі, синій банер «Щоб залишати пропозиції…» і
  sticky-кнопка «Зареєструватися».
- **Як:** блок «Умови запиту» прибрати або лишити тільки в сайдбарі; мету в картці зробити
  `grid-cols-2` (мобільний) / `grid-cols-4` лише від `xl`; «Конкуренція» прибрати (число вже
  у вкладці). Для гостя — одна sticky CTA «Подати пропозицію» → `AuthPromptModal` (як на /create),
  банер прибрати.

### 10. Сторінки входу/реєстрації — старий стиль
`app/[locale]/login/LoginContent.tsx:73` (і `register`, `forgot-password`, `auth/reset-password`):
`rounded-3xl shadow-2xl` — поза токенами ui-v2 (радіуси до 24px, тіні `--v2-shadow-*`).
- На мобільному форма в картці з відступами (вужче поле), а синя панель «Ласкаво просимо!»
  стоїть **під** формою — це просто скрол без користі.
- **Як:** на мобільному — без картки й тіні, форма на всю ширину; маркетингову панель
  `hidden lg:flex`. На desktop — `rounded-v2-2xl shadow-v2-float`. Винести спільний `AuthLayout`
  для 4 сторінок.

### 11. Сповіщення (тости) дублюють інлайн-помилки
- `features/proposals/ui/CreateProposalForm.tsx:165` — тост «Перевірте поля» при невалідній
  формі; `features/requests/ui/CreateRequestForm.tsx:228` — серверна помилка поля і тостом,
  і під полем.
- **Чому погано:** правило «помилки поруч із полем, фокус на першу помилку». Тост зверху справа
  на мобільному часто перекриває хедер і зникає раніше, ніж людина дочитає.
- **Як:** валідаційні/польові помилки — тільки інлайн (`applyServerFieldErrors` +
  `setFocus`); тост — лише для загальних помилок і успіху. `Toaster`
  (`app/providers/index.tsx:31`) на мобільному поставити `position="top-center"` або
  `bottom-center` з `offset` під sticky-бар.

---

## P2 — форми й доступність

### 12. Публічні форми без `autocomplete`
`features/auth/ui/LoginForm.tsx`, `RegisterForm.tsx`, `ForgotPasswordForm.tsx`,
`ResetPasswordForm.tsx`, `ChangePasswordModal.tsx`, `features/user/ui/EditProfileForm.tsx`,
`app/[locale]/contact/ContactContent.tsx` — `autoComplete` є тільки в адмінці.
- **Чому:** менеджери паролів і автозаповнення в iOS/Android працюють гірше, вхід довший.
- **Як:** `email` → `autoComplete="email"` + `spellCheck={false}`; пароль входу →
  `current-password`; реєстрація/скидання → `new-password`; ім'я → `given-name`/`family-name`.

### 13. Телефон у контактах — звичайний текстовий інпут
`features/user/ui/EditContactChannelsForm.tsx:131`
- **Як:** для `phone` — `type="tel" inputMode="tel" autoComplete="tel"`; для email —
  `type="email"`; placeholder з прикладом формату («+380 67 123 45 67»).

### 14. Кнопки/вкладки стають «тільки іконкою» на мобільному без назви
- `widgets/app/ProfileTabs/ProfileTabs.tsx:84,89` — текст `hidden sm:inline`, у скрінрідера
  на мобільному вкладка без імені.
- `features/admin/ui/ChangePasswordModal.tsx:22` — те саме.
- **Як:** `aria-label` на тригері або `sr-only sm:not-sr-only` замість `hidden sm:inline`.

### 15. Стан вкладок не в URL
`RequestDetailContent.tsx:276` (`defaultValue="proposals"`) — «Відхилені» не можна відкрити
посиланням, назад у браузері скидає вкладку.
- **Як:** `?tab=rejected` через `useSearchParams` (як фільтри на `/request`).

---

## P3 — i18n, формати, прибирання

### 16. Дати й гроші форматуються по-різному
- `entities/review/ui/ReviewCard/ReviewCard.tsx:49` — хардкод `'dd.MM.yyyy'`.
- `app/[locale]/proposal/[id]/ProposalDetailContent.tsx:93,243,324` — завжди `locale: uk`,
  навіть на `/en`.
- `widgets/admin/ModerationProposals/*` — `locale === 'uk' ? 'uk-UA' : 'en-US'` копіпастом.
- **Як:** один модуль `shared/utils/format.ts` з `formatDate(date, locale, style)`
  (`Intl.DateTimeFormat`), `formatPrice(value, locale)` (`Intl.NumberFormat`, `currency: 'UAH'`),
  `formatRelative` («2 дні тому» для карток — зараз «14.10.2026» гірше сканується).

### 17. Захардкоджені рядки поза Lingui
- `ui-v2/components/state.tsx:9,31` — `'Завантаження...'`, `'Помилка завантаження'` за
  замовчуванням (видно і на `/en`).
- `ui-v2/components/cascading-select.tsx:33` — `'Select...'`.
- `features/user/ui/EditProfileForm.tsx:209-210`,
  `features/user/ui/EditContactChannelsForm.tsx:137` — українські fallback-и.
- **Як:** дефолти брати з `t()`; три крапки → `…` («Завантаження…», «Пошук…»).

### 18. Мертвий код з моками
- `widgets/app/ProfileTabs/ProfileTabs.tsx:6-10` імпортує `Chat`, `ProfileStats`,
  `GamificationProgress`, `ProfileSettings`, але не рендерить. `ProfileStats` і `Chat` містять
  фейкові дані й хардкод-текст (`ProfileStats.tsx:20-45`, `Chat.tsx:29`).
- `src/App.css`, `src/index.css`, `src/vite-env.d.ts` — залишки Vite, ніде не імпортуються.
- Закоментований код у `app/[locale]/login/LoginContent.tsx:45-70`.
- **Як:** видалити; якщо статистика/чат у планах — зробити заново на ui-v2 з реальними даними.

---

## Порядок робіт (пропозиція)

1. **P0 (1–4)** — пів дня: рейтинг, текст довіри, `ErrorState` у 6 блоках, порожні пропозиції.
2. **Типографіка + Container/PageHeader (5–6)** — 1 день, дає найбільший візуальний ефект
   на мобільному, потім пройтись сторінками і прибрати локальні `max-w`/`pt`/`text-*`.
3. **Картки й деталі запиту (7–9)** — 1 день.
4. **Auth layout + тости (10–11)** — пів дня.
5. **Форми/a11y (12–15)** — пів дня.
6. **Формати, i18n, прибирання (16–18)** — пів дня.

Примітка щодо оточення: локальний `.env` зараз вказує на бекенд на vercel, який відхиляє
CORS-preflight із заголовком `X-Page` (його додає `src/shared/api/api.ts:50`), тому
категорії/пропозиції не вантажаться локально. Це не
дизайн, але через це в dev видно «вічні» спінери — варто або додати заголовок у
`Access-Control-Allow-Headers` на бекенді, або повернути API на shukayu.com.ua.
