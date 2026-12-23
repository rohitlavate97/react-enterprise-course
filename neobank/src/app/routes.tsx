import type { RouteObject } from 'react-router';
import { AppShell } from '@/app/AppShell';
import { NotFoundPage } from '@/app/NotFoundPage';
import { AccountPage } from '@/features/accounts/AccountPage';
import { ActivityPage } from '@/features/activity/ActivityPage';
import { KycPage } from '@/features/kyc/KycPage';
import { NetworkStatusPage } from '@/features/network/NetworkStatusPage';
import { OverviewPage } from '@/features/overview/OverviewPage';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'accounts/:accountId', element: <AccountPage /> },
      { path: 'activity', element: <ActivityPage /> },
      { path: 'documents', element: <KycPage /> },
      { path: 'status', element: <NetworkStatusPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
