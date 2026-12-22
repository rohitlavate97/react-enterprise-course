import type { components } from '@/api/schema';
import type { CurrentUser } from '@/features/users/user';

export type Permission = components['schemas']['Permission'];

/**
 * The server decides what a user may do and says so in /auth/me. The UI only
 * reads that list (no role table is copied into the front end), and every
 * endpoint checks again on the server.
 */
export function hasPermission(user: CurrentUser, permission: Permission): boolean {
  return user.permissions.includes(permission);
}
