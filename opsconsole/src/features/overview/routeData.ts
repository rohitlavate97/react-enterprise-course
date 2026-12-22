import type { QueryClient } from '@tanstack/react-query';
import type { LoaderFunctionArgs } from 'react-router';
import { userContext } from '@/features/auth/middleware';
import { hasPermission } from '@/features/auth/permissions';
import { auditQuery, usersQuery } from '@/features/users/queries';

export const ALL_USERS = { q: '', role: '', status: '' };

export function overviewLoader(queryClient: QueryClient) {
  return async ({ context }: LoaderFunctionArgs) => {
    const canSeeAudit = hasPermission(context.get(userContext), 'audit:view');
    // Fetch in parallel; never fetch data the user may not see.
    await Promise.all([
      queryClient.query({ ...usersQuery(ALL_USERS), staleTime: 'static' }),
      canSeeAudit ? queryClient.query({ ...auditQuery(), staleTime: 'static' }) : null,
    ]);
    return { canSeeAudit };
  };
}
