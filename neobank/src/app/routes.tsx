import type { QueryClient } from '@tanstack/react-query';
import type { RouteObject } from 'react-router';
import { AppShell } from '@/app/AppShell';
import { NotFoundPage } from '@/app/NotFoundPage';
import { routeModules } from '@/app/routeModules';
import { accountsQuery } from '@/features/accounts/queries';
import { OverviewPage } from '@/features/overview/OverviewPage';

/**
 * The overview (the landing page) is in the main bundle; every other page
 * is a lazy route, loaded on first visit or on intent (see prefetchRoute).
 * The index route's loader STARTS the accounts request without waiting for
 * it (no await): the fetch runs in parallel with rendering instead of after
 * it, which shortens the path to the LCP element (the net position).
 */
export function createRoutes(queryClient: QueryClient): RouteObject[] {
  return [
    {
      path: '/',
      element: <AppShell />,
      children: [
        {
          index: true,
          loader: () => {
            // TanStack Query 5.108: query() replaces prefetchQuery/fetchQuery.
            // A prefetch ignores the result and swallows the error (the page's
            // own useQuery shows it).
            queryClient.query(accountsQuery()).catch(() => undefined);
            return null;
          },
          element: <OverviewPage />,
        },
        {
          path: 'accounts/:accountId',
          lazy: async () => ({ Component: (await routeModules.account()).AccountPage }),
        },
        {
          path: 'accounts/:accountId/explorer',
          lazy: async () => ({ Component: (await routeModules.explorer()).ExplorerPage }),
        },
        {
          path: 'activity',
          lazy: async () => ({ Component: (await routeModules.activity()).ActivityPage }),
        },
        {
          path: 'documents',
          lazy: async () => ({ Component: (await routeModules.documents()).KycPage }),
        },
        {
          path: 'status',
          lazy: async () => ({ Component: (await routeModules.status()).NetworkStatusPage }),
        },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ];
}
