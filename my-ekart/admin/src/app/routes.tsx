import type { RouteObject } from 'react-router';
import { AuditPage } from '@/features/audit';
import { LoginPage } from '@/features/auth';
import { OrdersPage } from '@/features/orders';
import { ProductEditPage, ProductsPage } from '@/features/products';
import { UsersPage } from '@/features/users';
import { RequireAuth, RequirePermission } from '@/shared/auth/guards';
import type { Permission } from '@/shared/auth/permissions';
import { AppShell } from './AppShell';
import { HomePage } from './HomePage';
import { NotFoundPage } from './NotFoundPage';
import { RouteError } from './RouteError';

const guarded = (permission: Permission, element: React.ReactNode) => (
  <RequirePermission permission={permission}>{element}</RequirePermission>
);

export function createRoutes(): RouteObject[] {
  return [
    { path: '/login', element: <LoginPage />, errorElement: <RouteError /> },
    {
      path: '/',
      element: (
        <RequireAuth>
          <AppShell />
        </RequireAuth>
      ),
      errorElement: <RouteError />,
      children: [
        {
          errorElement: <RouteError />,
          children: [
            { index: true, element: <HomePage /> },
            { path: 'products', element: guarded('product:read', <ProductsPage />) },
            { path: 'products/:id', element: guarded('product:read', <ProductEditPage />) },
            { path: 'orders', element: guarded('order:read', <OrdersPage />) },
            { path: 'audit', element: guarded('audit:read', <AuditPage />) },
            { path: 'users', element: guarded('user:read', <UsersPage />) },
            { path: '*', element: <NotFoundPage /> },
          ],
        },
      ],
    },
  ];
}
