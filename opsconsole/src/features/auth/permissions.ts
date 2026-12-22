import type { Role, User } from '@/features/users/user';

export type Permission =
  'users:view' | 'users:suspend' | 'roles:view' | 'audit:view' | 'settings:edit';

/** What each role may do. The server enforces the same table (Phase 10). */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  ADMIN: ['users:view', 'users:suspend', 'roles:view', 'audit:view', 'settings:edit'],
  OPERATOR: ['users:view', 'users:suspend', 'audit:view'],
  VIEWER: ['users:view'],
};

export function hasPermission(user: User, permission: Permission): boolean {
  return ROLE_PERMISSIONS[user.role].includes(permission);
}
