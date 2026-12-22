import {
  createContext,
  data,
  redirect,
  type LoaderFunctionArgs,
  type MiddlewareFunction,
} from 'react-router';
import { ApiError } from '@/api/errors';
import { hasPermission, type Permission } from '@/features/auth/permissions';
import { getCurrentUser, restoreSession } from '@/features/auth/session';
import type { CurrentUser } from '@/features/users/user';

/** Typed router context: middleware sets it, loaders and actions read it. */
export const userContext = createContext<CurrentUser>();

/**
 * Runs before every loader and action under the protected layout. After a
 * reload there is no user in memory yet, so it first tries to restore the
 * session from the refresh cookie; only if that fails does it redirect.
 */
export const requireUser: MiddlewareFunction = async ({ request, context }) => {
  const user = getCurrentUser() ?? (await restoreSession());
  if (!user) {
    const url = new URL(request.url);
    throw redirect(`/login?redirectTo=${encodeURIComponent(`${url.pathname}${url.search}`)}`);
  }
  context.set(userContext, user);
};

/**
 * Throws a 403 unless the user has `permission` (from /auth/me). Call at the top
 * of protected loaders and actions: it saves a request the server would refuse,
 * and keeps the 403 inside the shell (Phase 09). The server still checks.
 */
export function assertPermission(
  context: LoaderFunctionArgs['context'],
  permission: Permission,
): CurrentUser {
  const user = context.get(userContext);
  if (!hasPermission(user, permission)) {
    throw data(`Your role does not include ${permission}.`, { status: 403 });
  }
  return user;
}

/**
 * Turns API errors that mean "not found" or "not allowed" into route error
 * responses, so the route's error page shows the right message. Other errors
 * are rethrown unchanged (they show as unexpected errors).
 */
export function rethrowAsRouteError(error: unknown): never {
  if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
    throw data(error.message, { status: error.status });
  }
  throw error;
}

/** Only same-site paths: never an open redirect (Phase 09). */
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
