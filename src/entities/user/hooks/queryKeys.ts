/** Ключі кешу користувачів і профілів. Тільки через цю фабрику (див. requestKeys). */
export const userKeys = {
  all: ['users'] as const,
  me: () => [...userKeys.all, 'me'] as const,
  myProfiles: () => [...userKeys.me(), 'profiles'] as const,
  profile: (id: string | number | undefined) => [...userKeys.all, 'profile', String(id)] as const,
  contacts: (id: string | number | undefined) => [...userKeys.all, 'contacts', String(id)] as const,
};
