import { getMe, login, logout } from '@/api/endpoints';
import { onSessionExpired, refreshAccessToken } from '@/api/http';
import { clearAccessToken, setAccessToken } from '@/api/tokenStore';
import type { CurrentUser } from '@/features/users/user';

/**
 * The signed-in user, held in memory next to the access token. Lives outside
 * React because middleware, loaders and actions run outside components.
 */
let currentUser: CurrentUser | null = null;

export function getCurrentUser(): CurrentUser | null {
  return currentUser;
}

/** Throws ApiError (401 with the server's generic message) on bad credentials. */
export async function signIn(email: string, password: string): Promise<CurrentUser> {
  const response = await login(email, password);
  setAccessToken(response.accessToken, response.expiresIn);
  currentUser = response.user;
  return response.user;
}

let restoring: Promise<CurrentUser | null> | null = null;

/**
 * After a reload the in-memory token is gone, but the httpOnly refresh cookie
 * may still be valid: exchange it for a new access token and load the user.
 * Single-flight, like the refresh itself.
 */
export function restoreSession(): Promise<CurrentUser | null> {
  if (currentUser) return Promise.resolve(currentUser);
  // The server sets the readable XSRF-TOKEN cookie together with the refresh
  // cookie. Without it a refresh cannot succeed (CSRF check), so skip the
  // request that would only be refused: signed-out visitors cost no API call.
  if (!document.cookie.split('; ').some((cookie) => cookie.startsWith('XSRF-TOKEN='))) {
    return Promise.resolve(null);
  }
  restoring ??= refreshAccessToken()
    .then(() => getMe())
    .then((user) => {
      currentUser = user;
      return user;
    })
    .catch(() => null) // no valid cookie: simply not signed in
    .finally(() => {
      restoring = null;
    });
  return restoring;
}

export async function signOut(): Promise<void> {
  try {
    await logout(); // revokes the refresh token on the server and clears the cookie
  } finally {
    clearAccessToken();
    currentUser = null;
  }
}

// When a refresh fails mid-session, forget the user too.
onSessionExpired(() => {
  currentUser = null;
});

/** Tests: start every test signed out. */
export function resetSessionForTesting(): void {
  clearAccessToken();
  currentUser = null;
  restoring = null;
}
