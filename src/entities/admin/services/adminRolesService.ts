import type { AdminRoleInput, IAdminRole, IAdminRolesResult } from '../types/admin';
import { adminCall as call } from './adminHttp';

export const adminRolesService = {
  list: () => call<IAdminRolesResult>('/roles'),
  create: (input: AdminRoleInput) =>
    call<IAdminRole>('/roles', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, patch: Partial<Omit<AdminRoleInput, 'key'>>) =>
    call<IAdminRole>(`/roles/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  remove: (id: string) => call<{ success: boolean }>(`/roles/${id}`, { method: 'DELETE' }),
};
