import { queryOptions } from '@tanstack/react-query';
import { getAuditEvents, getRoles, getUser, getUsers, type UserFilters } from '@/api/mockDb';

/**
 * Query definitions shared by loaders (which prefetch) and components (which
 * read). Phase 10 explains keys, caching and invalidation in depth.
 */
export const usersQuery = (filters: UserFilters) =>
  queryOptions({ queryKey: ['users', 'list', filters], queryFn: () => getUsers(filters) });

export const userQuery = (id: string) =>
  queryOptions({ queryKey: ['users', 'detail', id], queryFn: () => getUser(id) });

export const rolesQuery = () => queryOptions({ queryKey: ['roles'], queryFn: getRoles });

export const auditQuery = () => queryOptions({ queryKey: ['audit'], queryFn: getAuditEvents });

export function filtersFromSearch(searchParams: URLSearchParams): UserFilters {
  return {
    q: searchParams.get('q') ?? '',
    role: searchParams.get('role') ?? '',
    status: searchParams.get('status') ?? '',
  };
}
