import type { Permission } from '@/features/auth/permissions';
import { HomeIcon, ListIcon, SettingsIcon, ShieldIcon, UsersIcon } from '@/shared/components/icons';
import type { NavItem } from '@/shared/ui/shell/SideNav';

/** The menu, with the permission each entry needs (names from the API contract). */
export const NAV_ITEMS: readonly (NavItem & { permission: Permission | null })[] = [
  { label: 'Overview', href: '/', icon: HomeIcon, permission: null },
  { label: 'Users', href: '/users', icon: UsersIcon, permission: 'users:read' },
  { label: 'Roles', href: '/roles', icon: ShieldIcon, permission: 'roles:manage' },
  { label: 'Audit log', href: '/audit', icon: ListIcon, permission: 'reports:view' },
  { label: 'Settings', href: '/settings', icon: SettingsIcon, permission: 'settings:manage' },
];
