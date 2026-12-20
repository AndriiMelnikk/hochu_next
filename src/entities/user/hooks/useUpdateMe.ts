import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { userService } from '../services/userService';
import type { ContactChannel, IProfile, IUpdateProfileRequest, IUser } from '../types/User';
import { userKeys } from './queryKeys';

export interface UpdateMeVariables {
  data: IUpdateProfileRequest;
  /** Новий аватар: спершу завантажуємо файл, потім зберігаємо профіль з його URL. */
  avatarFile?: File | null;
}

/** Збереження свого профілю (разом із завантаженням аватара). */
export const useUpdateMe = (options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: async ({ data, avatarFile }: UpdateMeVariables) => {
      const avatar = avatarFile ? await userService.uploadAvatar(avatarFile) : data.avatar;
      return userService.updateMe({ ...data, avatar });
    },
    onSuccess: (user) => {
      queryClient.setQueryData<IUser>(userKeys.me(), user);
      void queryClient.invalidateQueries({ queryKey: userKeys.profile(user.profile._id) });
    },
  });
};

/** Контакти профілю. Повертає оновлений профіль. */
export const useUpdateContacts = (profileId: string, options?: MutationUiOptions) => {
  const queryClient = useQueryClient();

  return useMutation({
    ...options,
    mutationFn: (contacts: Partial<Record<ContactChannel, string>>) =>
      userService.updateContacts(profileId, contacts),
    onSuccess: (profile: IProfile) => {
      queryClient.setQueryData<IUser>(userKeys.me(), (me) =>
        me && me.profile._id === profileId ? { ...me, profile } : me,
      );
      void queryClient.invalidateQueries({ queryKey: userKeys.contacts(profileId) });
      void queryClient.invalidateQueries({ queryKey: userKeys.profile(profileId) });
    },
  });
};
