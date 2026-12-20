import { useQuery } from '@tanstack/react-query';
import { userService } from '../services/userService';
import { profileSchema, userSchema } from '../schemas/userSchema';
import type { IUser, IProfile } from '../types/User';
import { userKeys } from './queryKeys';

export const useUser = (id: string | number | undefined, options?: { initialData?: IProfile }) => {
  return useQuery<IProfile>({
    queryKey: userKeys.profile(id),
    queryFn: async () => {
      if (!id) throw new Error('User ID is required');
      const data = await userService.get(id);
      return profileSchema.parse(data) as IProfile;
    },
    enabled: !!id,
    initialData: options?.initialData,
  });
};

export const useMe = () => {
  return useQuery<IUser>({
    queryKey: userKeys.me(),
    queryFn: async () => {
      const data = await userService.getMe();
      return userSchema.parse(data) as IUser;
    },
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 401) return false;
      return failureCount < 1;
    },
  });
};
