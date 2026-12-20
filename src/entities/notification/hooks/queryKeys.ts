import type { IGetNotificationsRequest } from '../types/requests/GetNotifications';
import type { IGetRequestSubscriptionsRequest } from '../types/requests/GetRequestSubscriptions';

/** Ключі кешу сповіщень, налаштувань і підписок. Тільки через цю фабрику (див. requestKeys). */
export const notificationKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationKeys.all, 'list'] as const,
  list: (params: IGetNotificationsRequest) =>
    [
      ...notificationKeys.lists(),
      params.page,
      params.pageSize,
      params.unread,
      params.category,
      params.profileId,
    ] as const,
  unreadCount: () => [...notificationKeys.all, 'unread-count'] as const,
  preferences: (profileId: string | undefined) => ['notification-preferences', profileId] as const,
  subscriptions: (profileId: string | undefined) => ['request-subscriptions', profileId] as const,
  subscriptionsPage: (profileId: string | undefined, params: IGetRequestSubscriptionsRequest) =>
    [...notificationKeys.subscriptions(profileId), params.page, params.pageSize] as const,
  telegramLink: () => ['telegram-link-status'] as const,
};
