import { useMutation } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { authService } from '../services/authService';
import type { IChangePasswordRequest } from '../types/requests/ChangePasswordRequest';

export const useChangePassword = (options?: MutationUiOptions) =>
  useMutation({
    ...options,
    mutationFn: (data: IChangePasswordRequest) => authService.changePassword(data),
  });
