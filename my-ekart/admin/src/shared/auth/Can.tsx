import type { ReactNode } from 'react';
import { can, type Permission } from './permissions';
import { useCurrentUser } from './session';

/**
 * Renders its children only for users with the permission. This is a
 * convenience, never the protection: the API checks the same permission on
 * every request.
 */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return can(useCurrentUser(), permission) ? children : fallback;
}
