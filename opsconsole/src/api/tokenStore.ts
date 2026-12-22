/**
 * The access token lives in memory only: never in localStorage or a readable
 * cookie, where any injected script could steal it (XSS). A reload loses it;
 * the app then asks /auth/refresh for a new one using the httpOnly cookie.
 */
let accessToken: string | null = null;
let expiresAt = 0;

export function setAccessToken(token: string, expiresInSeconds: number): void {
  accessToken = token;
  expiresAt = Date.now() + expiresInSeconds * 1000;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function accessTokenExpiresAt(): number {
  return expiresAt;
}

export function clearAccessToken(): void {
  accessToken = null;
  expiresAt = 0;
}
