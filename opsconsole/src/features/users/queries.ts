import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import {
  getUser,
  listAuditEvents,
  listRoles,
  listUsers,
  type UserListParams,
} from '@/api/endpoints';

export const PAGE_SIZE = 10;
export const DEFAULT_SORT = 'fullName,asc';

/**
 * Query keys are hierarchical arrays: ['users'] covers every users query,
 * ['users', 'list'] every list, ['users', 'list', params] one page. Invalidation
 * matches by prefix, so one call can refresh lists and details together.
 */
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
};

export const usersQuery = (params: UserListParams) =>
  queryOptions({
    queryKey: userKeys.list(params),
    queryFn: () => listUsers(params),
    // While the next page loads, keep showing the previous one (no empty flash).
    placeholderData: keepPreviousData,
  });

export const userQuery = (id: string) =>
  queryOptions({ queryKey: userKeys.detail(id), queryFn: () => getUser(id) });

export const rolesQuery = () =>
  queryOptions({ queryKey: ['roles'], queryFn: listRoles, staleTime: 5 * 60_000 });

export const auditQuery = () => queryOptions({ queryKey: ['audit'], queryFn: listAuditEvents });

/**
 * URL ↔ API parameters. The URL is for people: 1-based ?page=2. The API is
 * Spring Data: 0-based page=1. Convert in exactly one place.
 */
export function listParamsFromSearch(searchParams: URLSearchParams): UserListParams {
  const page = Number.parseInt(searchParams.get('page') ?? '1', 10);
  return {
    page: Number.isNaN(page) || page < 1 ? 0 : page - 1,
    size: PAGE_SIZE,
    sort: searchParams.get('sort') ?? DEFAULT_SORT,
    q: searchParams.get('q') ?? '',
    role: searchParams.get('role') ?? '',
    status: searchParams.get('status') ?? '',
  };
}

/** "fullName,desc" → { field, direction }, with safe defaults for hand-edited URLs. */
export function parseSort(sort: string | null): { field: string; direction: 'asc' | 'desc' } {
  const [field = 'fullName', direction] = (sort ?? DEFAULT_SORT).split(',');
  return { field, direction: direction === 'desc' ? 'desc' : 'asc' };
}
