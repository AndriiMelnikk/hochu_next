import { useMutation, useMutationState } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { requestService } from '../services/requestService';
import { uploadMutationKeys } from './queryKeys';

/**
 * Завантаження фото для запиту чи пропозиції (POST /api/upload/post).
 * Файли йдуть по одному, порядок URL збігається з порядком файлів.
 */
export const useUploadImages = (options?: MutationUiOptions) =>
  useMutation({
    ...options,
    mutationFn: async (files: File[]) => {
      const urls: string[] = [];
      for (const file of files) {
        urls.push(await requestService.uploadPostImage(file));
      }
      return urls;
    },
  });

/** Видалення завантаженого файлу за URL. Кілька видалень можуть іти паралельно. */
export const useDeleteUploadedFile = (options?: MutationUiOptions) =>
  useMutation({
    ...options,
    mutationKey: uploadMutationKeys.deleteFile,
    mutationFn: (url: string) => requestService.deleteFile(url),
  });

/** URL, які зараз видаляються (для спінера на конкретному фото). */
export const useDeletingFileUrls = () =>
  useMutationState({
    filters: { mutationKey: uploadMutationKeys.deleteFile, status: 'pending' },
    select: (mutation) => mutation.state.variables as string,
  });
