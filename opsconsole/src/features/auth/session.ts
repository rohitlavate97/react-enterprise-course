import { getMe, login, logout } from '@/api/endpoints';
import { onSessionExpired, refreshAccessToken } from '@/api/http';
import { clearAccessToken, setAccessToken } from '@/api/tokenStore';
import { announceSignOut } from '@/features/auth/authChannel';
import { useAuthStore } from '@/features/auth/authStore';
import type { CurrentUser } from '@/features/users/user';

/** For middleware and loaders: the store's current value, no subscription. */
export function getCurrentUser(): CurrentUser | null {
  return useAuthStore.getState().user;
}

function remember(user: CurrentUser): void {
  useAuthStore.setState({ user, status: 'signedIn' });
}

/** Forget this tab's session: token and user. Used for sign-out, expiry and other tabs. */
export function forgetLocalSession(): void {
  clearAccessToken();
  useAuthStore.setState({ user: null, status: 'signedOut' });
}

/** Throws ApiError (401 with the server's generic message) on bad credentials. */
export async function signIn(email: string, password: string): Promise<CurrentUser> {
  const response = await login(email, password);
  setAccessToken(response.accessToken, response.expiresIn);
  remember(response.user);
  return response.user;
}

let restoring: Promise<CurrentUser | null> | null = null;

/**
 * After a reload the in-memory token is gone, but the httpOnly refresh cookie
 * may still be valid: exchange it for a new access token and load the user.
 * Single-flight, like the refresh itself.
 */
export function restoreSession(): Promise<CurrentUser | null> {
  const known = getCurrentUser();
  if (known) return Promise.resolve(known);
  // The server sets the readable XSRF-TOKEN cookie together with the refresh
  // cookie. Without it a refresh cannot succeed (CSRF check), so skip the
  // request that would only be refused: signed-out visitors cost no API call.
  if (!document.cookie.split('; ').some((cookie) => cookie.startsWith('XSRF-TOKEN='))) {
    useAuthStore.setState({ status: 'signedOut' });
    return Promise.resolve(null);
  }
  restoring ??= refreshAccessToken()
    .then(() => getMe())
    .then((user) => {
      remember(user);
      return user;
    })
    .catch(() => {
      useAuthStore.setState({ status: 'signedOut' });
      return null; // no valid cookie: simply not signed in
    })
    .finally(() => {
      restoring = null;
    });
  return restoring;
}

export async function signOut(): Promise<void> {
  try {
    await logout(); // revokes the refresh token on the server and clears the cookie
  } finally {
    forgetLocalSession();
    announceSignOut(); // every other tab signs out too
  }
}

// When a refresh fails mid-session, forget the user too.
onSessionExpired(forgetLocalSession);

/** Tests: start every test signed out. */
export function resetSessionForTesting(): void {
  clearAccessToken();
  useAuthStore.setState(useAuthStore.getInitialState(), true);
  restoring = null;
}
