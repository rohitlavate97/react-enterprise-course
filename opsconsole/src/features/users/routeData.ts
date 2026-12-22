import type { QueryClient } from '@tanstack/react-query';
import type { LoaderFunctionArgs } from 'react-router';
import { assertPermission, rethrowAsRouteError } from '@/features/auth/middleware';
import { listParamsFromSearch, userQuery, usersQuery } from '@/features/users/queries';

export function usersLoader(queryClient: QueryClient) {
  return async ({ request, context }: LoaderFunctionArgs) => {
    assertPermission(context, 'users:read');
    const params = listParamsFromSearch(new URL(request.url).searchParams);
    await queryClient
      .query({ ...usersQuery(params), staleTime: 'static' })
      .catch(rethrowAsRouteError);
    return { params };
  };
}

export function userLoader(queryClient: QueryClient) {
  return async ({ params, context }: LoaderFunctionArgs) => {
    assertPermission(context, 'users:read');
    const id = params.userId ?? '';
    // The API answers 404 for an unknown id; show the route's 404 page.
    const user = await queryClient
      .query({ ...userQuery(id), staleTime: 'static' })
      .catch(rethrowAsRouteError);
    return { id, fullName: user.fullName };
  };
}
