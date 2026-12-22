import type { QueryClient } from '@tanstack/react-query';
import { data, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { setUserStatus } from '@/api/mockDb';
import { assertPermission } from '@/features/auth/middleware';
import { filtersFromSearch, userQuery, usersQuery } from '@/features/users/queries';

/** The URL is the source of truth for filters: shareable, bookmarkable, back-button friendly. */
export function usersLoader(queryClient: QueryClient) {
  return async ({ request, context }: LoaderFunctionArgs) => {
    assertPermission(context, 'users:view');
    const filters = filtersFromSearch(new URL(request.url).searchParams);
    // "Use the cache if there is anything in it, otherwise fetch" (TanStack
    // Query 5.108's replacement for the deprecated ensureQueryData). Stale data
    // still refetches in the background once the component subscribes.
    await queryClient.query({ ...usersQuery(filters), staleTime: 'static' });
    return { filters };
  };
}

export function userLoader(queryClient: QueryClient) {
  return async ({ params, context }: LoaderFunctionArgs) => {
    assertPermission(context, 'users:view');
    const id = params.userId ?? '';
    const user = await queryClient.query({ ...userQuery(id), staleTime: 'static' });
    if (!user) throw data(`No user with id "${id}".`, { status: 404 });
    return { id, name: user.name };
  };
}

export function userStatusAction(queryClient: QueryClient) {
  return async ({ request, params, context }: ActionFunctionArgs) => {
    // Actions need their own checks: hiding a button does not stop a request.
    const actor = assertPermission(context, 'users:suspend');
    const formData = await request.formData();
    const intent = formData.get('intent');
    if (intent !== 'suspend' && intent !== 'reactivate') {
      throw data('Unknown intent.', { status: 400 });
    }
    const id = params.userId ?? '';
    const updated = await setUserStatus(
      id,
      intent === 'suspend' ? 'SUSPENDED' : 'ACTIVE',
      actor.name,
    );
    // Mark cached users and the audit log stale; active queries refetch.
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['users'] }),
      queryClient.invalidateQueries({ queryKey: ['audit'] }),
    ]);
    return {
      message: `${updated.name} is now ${updated.status === 'ACTIVE' ? 'active' : 'suspended'}.`,
    };
  };
}
