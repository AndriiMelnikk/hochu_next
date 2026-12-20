import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import type { ILoginRequest } from '../types/requests/LoginRequest';
import type { IRegisterRequest } from '../types/requests/RegisterRequest';
import type { IForgotPasswordRequest } from '../types/requests/ForgotPasswordRequest';
import type { IResetPasswordRequest } from '../types/requests/ResetPasswordRequest';

/**
 * Дії сесії. Сесія (користувач, профілі, isAuth) живе в useAuthStore,
 * а стан запиту (isPending, помилка) — тут, як і для решти мутацій.
 */
export const useLogin = (options?: MutationUiOptions) =>
  useMutation({
    ...options,
    mutationFn: (data: ILoginRequest) => useAuthStore.getState().login(data),
  });

export const useRegister = (options?: MutationUiOptions) =>
  useMutation({
    ...options,
    mutationFn: (data: IRegisterRequest) => useAuthStore.getState().register(data),
  });

/** Вихід: локальна сесія чиститься завжди, разом із кешем запитів попереднього користувача. */
export const useLogout = (options?: MutationUiOptions) => {
  const queryClient = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: () => useAuthStore.getState().logout(),
    onSettled: () => queryClient.clear(),
  });
};

export const useForgotPassword = (options?: MutationUiOptions) =>
  useMutation({
    ...options,
    mutationFn: (data: IForgotPasswordRequest) => authService.forgotPassword(data),
  });

export const useResetPassword = (options?: MutationUiOptions) =>
  useMutation({
    ...options,
    mutationFn: (data: IResetPasswordRequest) => authService.resetPassword(data),
  });
