import { can, type Permission, type Principal } from '@/shared/auth/permissions';

export interface NavItem {
  to: string;
  label: string;
  permission: Permission;
}

/** One list drives both the menu and the route guards, so they cannot drift apart. */
export const NAV: readonly NavItem[] = [
  { to: '/products', label: 'Products', permission: 'product:read' },
  { to: '/orders', label: 'Orders', permission: 'order:read' },
  { to: '/audit', label: 'Audit log', permission: 'audit:read' },
  { to: '/users', label: 'Staff', permission: 'user:read' },
];

export const visibleNav = (user: Principal | null) =>
  NAV.filter((item) => can(user, item.permission));
