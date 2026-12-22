import { adminCall } from './adminHttp';

export interface IAdminTelegramStatus {
  /** Чи налаштований бот на сервері. */
  available: boolean;
  linked: boolean;
  telegramUsername: string | null;
  linkedAt: string | null;
}

export interface IAdminTelegramLinkToken {
  deepLink: string;
  expiresAt: string;
}

/** Бот для персоналу: сюди надходять запити, що чекають на модерацію. */
export const adminTelegramService = {
  status: () => adminCall<IAdminTelegramStatus>('/telegram'),
  createLinkToken: () =>
    adminCall<IAdminTelegramLinkToken>('/telegram/link-token', { method: 'POST' }),
  unlink: () => adminCall<IAdminTelegramStatus>('/telegram', { method: 'DELETE' }),
};
