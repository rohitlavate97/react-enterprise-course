/**
 * Permissions, not roles, are what the UI checks. The server owns the
 * role → permission mapping and sends the signed-in user's permissions;
 * the client never derives them from a role name. Adding a role, or moving
 * a permission between roles, then needs no front-end release.
 */
export const PERMISSIONS = [
  'product:read',
  'product:write',
  'product:price',
  'order:read',
  'order:refund',
  'user:read',
  'audit:read',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export interface Principal {
  id: string;
  name: string;
  role: string; // for display only
  permissions: readonly Permission[];
}

export function can(user: Principal | null, permission: Permission): boolean {
  return user?.permissions.includes(permission) ?? false;
}

export function canAll(user: Principal | null, permissions: readonly Permission[]): boolean {
  return permissions.every((permission) => can(user, permission));
}
