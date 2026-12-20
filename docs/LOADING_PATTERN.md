# Завантаження, запити й помилки: єдиний патерн

Як у фронті показувати, що запит триває, і як обробляти його результат.
Новий код пишемо так; старий переводимо поступово (див. «Що ще не переведено»).

## 1. Дані з сервера — тільки React Query

- Читання: `useQuery` у `entities/<x>/hooks/useXxx.ts`.
- Зміни (POST/PUT/PATCH/DELETE): `useMutation` у `entities/<x>/hooks/useXxx.ts`.
- Zustand — лише для стану інтерфейсу (сесія, роль для перегляду), не для даних з API
  і не для прапорців `loading`.
- Не викликати `xxxService.*` прямо з компонента і не тримати `useState(false)` для «йде запит».

## 2. Ключі кешу — тільки через фабрики

Кожна сутність має `entities/<x>/hooks/queryKeys.ts` (`requestKeys`, `proposalKeys`, `userKeys`,
`reviewKeys`, `notificationKeys`, `categoryKeys`, `locationKeys`, `blogKeys`).

```ts
useQuery({ queryKey: requestKeys.detail(id), ... });
queryClient.invalidateQueries({ queryKey: proposalKeys.lists(requestId) });
```

Рядкові масиви на кшталт `['requests', id]` не пишемо: через них інвалідація тихо
не збігалася з ключем запиту. Інвалідація після мутації живе в `onSuccess` хука мутації, а не в UI.
Ключі іншої сутності беремо через `@x`: `import { requestKeys } from '@entities/request/@x/proposal'`.

## 3. Тости — через `meta` мутації

Хук мутації приймає `options?: MutationUiOptions` і передає їх у `useMutation`:

```ts
export const useAcceptProposal = (requestId: string, options?: MutationUiOptions) =>
  useMutation({ ...options, mutationFn: ..., onSuccess: ... });
```

Компонент передає перекладені тексти, а показ бере на себе QueryClient
(`src/shared/api/queryClient.ts`):

```ts
const { mutateAsync } = useAcceptProposal(requestId, {
  meta: { successMessage: t('proposal.accept.success'), errorMessage: t('proposal.accept.error') },
});
```

- `errorMessage` — запасний текст. Якщо бекенд повернув зрозуміле повідомлення, показується воно.
- Без `meta.errorMessage` помилку обробляє сам компонент (наприклад, підсвічує поле форми).
- Тости тільки з `sonner`.

## 4. Текст помилки — `getErrorMessage`

Якщо тост показуєте вручну:

```ts
import { getErrorMessage } from '@shared/api';
toast.error(getErrorMessage(err, t('profile.edit.error')));
```

Помилки валідації бекенду для форми — `applyServerFieldErrors`: ставить їх біля полів
і повертає першу, щоб показати її й у тості (поле може бути поза екраном):

```ts
} catch (err) {
  const fieldMessage = applyServerFieldErrors(err, SERVER_FIELDS, setError);
  toast.error(fieldMessage ?? getErrorMessage(err, t('request.create.error')));
}
```

Не читати `err.message` (це технічний рядок axios) і не `err.response.data.friendlyMessage`
(такого поля там немає). Для адмін-API — `getAdminErrorMessage` з `features/admin/lib`.

## 5. Кнопка — `loading`

```tsx
<Button type="submit" loading={mutation.isPending}>
  {t('profile.edit.submit')}
</Button>
```

Кнопка сама стає неактивною (без подвійного кліку й повторного Enter), показує спінер,
лишає свій колір і ширину, ставить `aria-busy`. Текст кнопки не міняємо на «Збереження…».

## 6. Підтвердження дії — `ConfirmDialog`

```tsx
<ConfirmDialog
  open={open}
  onOpenChange={onOpenChange}
  title={t('proposal.reject.confirmTitle')}
  description={t('proposal.reject.confirmDescription')}
  cancelLabel={t('proposal.reject.cancel')}
  confirmLabel={t('proposal.reject.submit')}
  variant="danger"
  onConfirm={() => mutateAsync(proposalId)}
/>
```

Поки проміс `onConfirm` не завершився, діалог не закривається (ні «Скасувати», ні Esc, ні клік
поза ним). Успіх — діалог закривається; помилка — лишається відкритим для повтору.
Приклад: `src/features/proposals/ui/*ProposalModal.tsx`, демо: `/uk/ui-kit`.

## 7. Стани списку й сторінки

`LoadingState` / `ErrorState` / `EmptyState` з `@/ui-v2`. Перше завантаження — `isPending`.
Хуки списків (`useRequests`, `useRequestsByProposals`) мають `placeholderData: keepPreviousData`:
під час переходу на іншу сторінку чи фільтр дані не ховаємо, а приглушуємо за `isPlaceholderData`
(`opacity-70 transition-opacity`). Дані з SSR передаємо як `initialData` лише для тих самих параметрів.

## 8. Фото

`useUploadImages()` — завантажити файли (повертає URL у тому ж порядку), `useDeleteUploadedFile()` —
видалити за URL, `useDeletingFileUrls()` — які URL зараз видаляються (спінер на конкретному фото).
Усе з `@/entities/request`. Видалення прибраних фото після збереження не блокує успіх.

## 9. Сесія: вхід, вихід, адмінка

- `useLogin` / `useRegister` / `useLogout` / `useForgotPassword` / `useResetPassword` з
  `@/entities/auth`. Стор `useAuthStore` тримає лише сесію (`isAuth`, `user`), без `isLoading`/`error`.
- `useLogout` після виходу чистить увесь кеш (`queryClient.clear()`), щоб дані попереднього
  користувача не показались наступному. Виходити тільки через нього.
- Вхід в адмінку — `useAdminLogin` з `@/entities/admin`; причина відмови — `AdminLoginError.code`.
- Адмін-API має власні тексти помилок (`getAdminErrorMessage`), тому в адмінці тост помилки
  показуємо в обробнику й кидаємо помилку далі — `ConfirmDialog` лишається відкритим.

## 10. Маршрути: `loading.tsx` і `error.tsx`

- `app/[locale]/error.tsx` — межа помилок для всіх сторінок: зрозумілий текст і «Спробувати ще раз».
- Сторінки, що чекають API на сервері (`request/[id]`, `proposal/[id]`, `profile/[id]`,
  `categories/[slug]`), мають `loading.tsx` з `PageSkeleton` — під час переходу видно скелетон,
  а не стару сторінку.

## Свідомі винятки

- `ConfirmDialog`, `RejectReasonDialog`, `PasswordFormModal` тримають власний `pending`: це спільні
  діалоги, які чекають проміс з `onConfirm`/`onSubmit` і не знають, яка мутація за ним.
- Адмінські «Ціни» й «Колекції» поки працюють з локальним стором (без API), тож їхні
  `AlertDialog` синхронні. Коли з'явиться API — перевести на мутації й `ConfirmDialog`.
- Успіх форми контактів показуємо в компоненті: тост з описом, а `meta` вміє лише один рядок.
