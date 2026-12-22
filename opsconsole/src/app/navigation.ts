import type { Permission } from '@/features/auth/permissions';
import { HomeIcon, ListIcon, SettingsIcon, ShieldIcon, UsersIcon } from '@/shared/components/icons';
import type { NavItem } from '@/shared/ui/shell/SideNav';

/** The menu, with the permission each entry needs. Filtered per user at render. */
export const NAV_ITEMS: readonly (NavItem & { permission: Permission | null })[] = [
  { label: 'Overview', href: '/', icon: HomeIcon, permission: null },
  { label: 'Users', href: '/users', icon: UsersIcon, permission: 'users:view' },
  { label: 'Roles', href: '/roles', icon: ShieldIcon, permission: 'roles:view' },
  { label: 'Audit log', href: '/audit', icon: ListIcon, permission: 'audit:view' },
  { label: 'Settings', href: '/settings', icon: SettingsIcon, permission: 'settings:edit' },
];
