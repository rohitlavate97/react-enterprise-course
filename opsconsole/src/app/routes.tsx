import type { QueryClient } from '@tanstack/react-query';
import { data, type RouteObject } from 'react-router';
import { rootLoader } from '@/app/rootLoader';
import { RootLayout } from '@/app/RootLayout';
import { userNameFromLoaderData, type RouteHandle } from '@/app/routeHandle';
import { RouteErrorPage } from '@/app/RouteErrorPage';
import { AuditPage } from '@/features/audit/AuditPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { InviteUsersPage } from '@/features/invitations/InviteUsersPage';
import { assertPermission, requireUser, rethrowAsRouteError } from '@/features/auth/middleware';
import { loginAction, loginLoader, logoutAction } from '@/features/auth/routeData';
import { OverviewPage } from '@/features/overview/OverviewPage';
import { overviewLoader } from '@/features/overview/routeData';
import { RolesPage } from '@/features/roles/RolesPage';
import { auditQuery, rolesQuery } from '@/features/users/queries';
import { userLoader, usersLoader } from '@/features/users/routeData';
import { UserDetailPage } from '@/features/users/UserDetailPage';
import { UsersPage } from '@/features/users/UsersPage';

/**
 * The whole route tree in one place. A factory, so the app and each test
 * pass their own QueryClient (no data shared between tests).
 */
export function createRoutes(queryClient: QueryClient): RouteObject[] {
  return [
    { path: '/login', element: <LoginPage />, loader: loginLoader, action: loginAction },
    { path: '/logout', action: logoutAction(queryClient) },
    {
      id: 'root',
      path: '/',
      middleware: [requireUser],
      loader: rootLoader,
      element: <RootLayout />,
      // Errors in the layout itself (rare) replace the whole page.
      errorElement: <RouteErrorPage />,
      handle: { crumb: 'Overview' } satisfies RouteHandle,
      children: [
        {
          // A pathless route whose only job is an error boundary *inside* the
          // shell: 403 and 404 keep the navigation visible.
          errorElement: <RouteErrorPage />,
          children: [
            { index: true, element: <OverviewPage />, loader: overviewLoader(queryClient) },
            {
              path: 'users',
              handle: { crumb: 'Users' } satisfies RouteHandle,
              children: [
                { index: true, element: <UsersPage />, loader: usersLoader(queryClient) },
                {
                  // Static segments rank above :userId, so /users/invite is not a user id.
                  path: 'invite',
                  element: <InviteUsersPage />,
                  loader: ({ context }) => {
                    assertPermission(context, 'users:write');
                    return null;
                  },
                  handle: { crumb: 'Invite' } satisfies RouteHandle,
                },
                {
                  path: ':userId',
                  element: <UserDetailPage />,
                  loader: userLoader(queryClient),
                  handle: {
                    // loaderData is undefined when the loader threw (a 404): the
                    // error page renders breadcrumbs too, so never assume data.
                    crumb: (loaderData) => userNameFromLoaderData(loaderData) ?? 'User',
                  } satisfies RouteHandle,
                },
              ],
            },
            {
              path: 'roles',
              loader: ({ context }) => {
                assertPermission(context, 'roles:manage');
                return queryClient
                  .query({ ...rolesQuery(), staleTime: 'static' })
                  .catch(rethrowAsRouteError);
              },
              element: <RolesPage />,
              handle: { crumb: 'Roles' } satisfies RouteHandle,
            },
            {
              path: 'audit',
              loader: ({ context }) => {
                assertPermission(context, 'reports:view');
                return queryClient
                  .query({ ...auditQuery(), staleTime: 'static' })
                  .catch(rethrowAsRouteError);
              },
              element: <AuditPage />,
              handle: { crumb: 'Audit log' } satisfies RouteHandle,
            },
            {
              path: 'settings',
              loader: ({ context }) => {
                assertPermission(context, 'settings:manage');
                return null;
              },
              handle: { crumb: 'Settings' } satisfies RouteHandle,
              // Code splitting: Vite puts SettingsPage in its own file, fetched
              // the first time this route matches.
              lazy: {
                Component: async () =>
                  (await import('@/features/settings/SettingsPage')).SettingsPage,
              },
            },
            {
              // Anything else inside the shell: a 404 with the menu still there.
              path: '*',
              loader: () => {
                throw data('Not found', { status: 404 });
              },
            },
          ],
        },
      ],
    },
  ];
}
