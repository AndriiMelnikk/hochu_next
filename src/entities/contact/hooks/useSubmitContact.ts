import { useMutation } from '@tanstack/react-query';
import type { MutationUiOptions } from '@shared/api';
import { contactService } from '../services/contactService';
import type { IContactRequest } from '../types/requests/ContactRequest';

/** Відправка форми зворотного зв'язку. */
export const useSubmitContact = (options?: MutationUiOptions) =>
  useMutation({
    ...options,
    mutationFn: (data: IContactRequest) => contactService.submit(data),
  });
