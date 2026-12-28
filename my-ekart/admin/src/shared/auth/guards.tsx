import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Forbidden } from '@/shared/ui/Forbidden';
import { can, type Permission } from './permissions';
import { useCurrentUser } from './session';

/** Signed-out users go to sign in, and come back afterwards. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const location = useLocation();
  if (!user)
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  return children;
}

/**
 * A page for users with a permission; others see "no access" instead of a
 * page that would fail on every request. (Typing the URL does not get
 * around anything: the API refuses the data.)
 */
export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  return can(useCurrentUser(), permission) ? children : <Forbidden />;
}
