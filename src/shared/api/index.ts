export { api } from './api';
export * from './api';
export { ENDPOINTS } from './endpoints';
export { uploadFile } from './uploadFile';
export { getErrorMessage, applyServerFieldErrors } from './errors';
// queryClient.ts тягне sonner (клієнтський модуль), тому імпортуємо його напряму:
// '@shared/api/queryClient', щоб не потрапив у серверні компоненти через цей index.
export type { MutationToastMeta, MutationUiOptions } from './queryClient';
