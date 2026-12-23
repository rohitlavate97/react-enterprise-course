import type { RouteObject } from 'react-router';
import { AppShell } from '@/app/AppShell';
import { NotFoundPage } from '@/app/NotFoundPage';
import { AccountPage } from '@/features/accounts/AccountPage';
import { OverviewPage } from '@/features/overview/OverviewPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'accounts/:accountId', element: <AccountPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
