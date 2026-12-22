import type { QueryClient } from '@tanstack/react-query';
import type { LoaderFunctionArgs } from 'react-router';
import { userContext } from '@/features/auth/middleware';
import { hasPermission } from '@/features/auth/permissions';
import { auditQuery, DEFAULT_SORT, usersQuery } from '@/features/users/queries';

/** One page of 100 is enough for the overview's counts (a real API would offer /dashboard/metrics). */
export const OVERVIEW_USERS = {
  page: 0,
  size: 100,
  sort: DEFAULT_SORT,
  q: '',
  role: '',
  status: '',
};

export function overviewLoader(queryClient: QueryClient) {
  return async ({ context }: LoaderFunctionArgs) => {
    const user = context.get(userContext);
    const canSeeUsers = hasPermission(user, 'users:read');
    const canSeeAudit = hasPermission(user, 'reports:view');
    await Promise.all([
      canSeeUsers
        ? queryClient.query({ ...usersQuery(OVERVIEW_USERS), staleTime: 'static' })
        : null,
      canSeeAudit ? queryClient.query({ ...auditQuery(), staleTime: 'static' }) : null,
    ]);
    return { canSeeUsers, canSeeAudit };
  };
}
