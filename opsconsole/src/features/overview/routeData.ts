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

/**
 * Phase 09/10 awaited both widgets' data here, so the page waited for the
 * slowest request and one failure failed the whole page. Now the loader only
 * STARTS the requests (render-as-you-fetch) and returns at once; each widget
 * suspends on its own query behind its own Suspense and error boundary.
 */
export function overviewLoader(queryClient: QueryClient) {
  return ({ context }: LoaderFunctionArgs) => {
    const user = context.get(userContext);
    const canSeeUsers = hasPermission(user, 'users:read');
    const canSeeAudit = hasPermission(user, 'reports:view');
    // Not awaited. Errors are kept in the cache and surface in the widget.
    if (canSeeUsers) void queryClient.query(usersQuery(OVERVIEW_USERS)).catch(() => undefined);
    if (canSeeAudit) void queryClient.query(auditQuery()).catch(() => undefined);
    return { canSeeUsers, canSeeAudit };
  };
}
