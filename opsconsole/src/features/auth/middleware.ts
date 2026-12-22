import {
  createContext,
  data,
  redirect,
  type LoaderFunctionArgs,
  type MiddlewareFunction,
} from 'react-router';
import { hasPermission, type Permission } from '@/features/auth/permissions';
import { getCurrentUser } from '@/features/auth/session';
import type { User } from '@/features/users/user';

/** Typed router context: middleware sets it, loaders and actions read it. */
export const userContext = createContext<User>();

/**
 * Runs before every loader and action under the protected layout. Loaders of
 * nested routes run in parallel, so a check in the layout's loader alone would
 * not stop a child loader from fetching data for a signed-out user. Middleware
 * runs first, for all of them.
 */
export const requireUser: MiddlewareFunction = ({ request, context }) => {
  const user = getCurrentUser();
  if (!user) {
    const url = new URL(request.url);
    const redirectTo = `${url.pathname}${url.search}`;
    throw redirect(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
  }
  context.set(userContext, user);
};

/**
 * Throws a 403 unless the signed-in user has `permission`. Call it at the top
 * of every loader and action that reads or changes protected data.
 *
 * Why not a permission middleware on each route? Middleware runs before ALL
 * loaders, including the layout's, so a 403 thrown there leaves the layout
 * without data and React Router renders the root error page: the 403 appears
 * without the shell. In a loader, the layout's loader has already succeeded
 * and the error renders inside the shell. And each loader must check for
 * itself, because nested loaders run in parallel.
 */
export function assertPermission(
  context: LoaderFunctionArgs['context'],
  permission: Permission,
): User {
  const user = context.get(userContext);
  if (!hasPermission(user, permission)) {
    throw data(`Your role does not include ${permission}.`, { status: 403 });
  }
  return user;
}

/**
 * Where to go after signing in. Only same-site paths are allowed: accepting
 * any URL here would be an open redirect, a favourite phishing trick
 * (/login?redirectTo=https://evil.example).
 */
export function safeRedirectTarget(value: string | null): string {
  if (
    value === null ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.startsWith('/\\')
  ) {
    return '/';
  }
  return value;
}
