import { db, ROLE_PERMISSIONS } from '@/mocks/data';
import type { components } from '@/api/schema';

type CurrentUser = components['schemas']['CurrentUser'];

/** Server-side session state of the mock API (a real server keeps this in a database). */
const accessTokens = new Map<string, { userId: string; expiresAt: number }>();

/**
 * Refresh tokens survive a page reload, as a real server's sessions would.
 * (The mock "server" runs inside the page, so without this a reload wiped the
 * table and every refresh after a reload failed with 401.) Mock-only: a real
 * server keeps this in its database, never in the browser.
 */
const STORE_KEY = 'msw:refresh-tokens';

function loadRefreshTokens(): Map<string, string> {
  try {
    return new Map(
      JSON.parse(window.sessionStorage.getItem(STORE_KEY) ?? '[]') as [string, string][],
    );
  } catch {
    return new Map();
  }
}

const refreshTokens = loadRefreshTokens(); // token → userId (deleted when rotated)

function saveRefreshTokens(): void {
  try {
    window.sessionStorage.setItem(STORE_KEY, JSON.stringify([...refreshTokens]));
  } catch {
    // Storage unavailable: sessions simply do not survive a reload.
  }
}

export const ACCESS_TOKEN_TTL_SECONDS = 900; // 15 minutes, as in the course design

function randomToken(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replaceAll('-', '')}`;
}

export function issueAccessToken(userId: string): { accessToken: string; expiresIn: number } {
  const accessToken = randomToken('at');
  accessTokens.set(accessToken, {
    userId,
    expiresAt: Date.now() + ACCESS_TOKEN_TTL_SECONDS * 1000,
  });
  return { accessToken, expiresIn: ACCESS_TOKEN_TTL_SECONDS };
}

export function issueRefreshToken(userId: string): string {
  const token = randomToken('rt');
  refreshTokens.set(token, userId);
  saveRefreshTokens();
  return token;
}

/** Single use: a refresh token works once and is replaced (rotation). */
export function consumeRefreshToken(token: string | undefined): string | null {
  if (token === undefined) return null;
  const userId = refreshTokens.get(token) ?? null;
  refreshTokens.delete(token);
  saveRefreshTokens();
  return userId;
}

export function revokeRefreshToken(token: string | undefined): void {
  if (token !== undefined) refreshTokens.delete(token);
  saveRefreshTokens();
}

/** Returns the user id for a valid, unexpired Bearer token. */
export function userIdFromAuthorization(header: string | null): string | null {
  const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
  if (token === null) return null;
  const entry = accessTokens.get(token);
  if (!entry || entry.expiresAt <= Date.now()) return null;
  return entry.userId;
}

export function currentUserFor(userId: string): CurrentUser | null {
  const user = db.users.find((candidate) => candidate.id === userId);
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    roles: [user.role],
    permissions: ROLE_PERMISSIONS[user.role],
  };
}

/** Test helper: make every issued access token expire now (forces the refresh flow). */
export function expireAllAccessTokens(): void {
  for (const entry of accessTokens.values()) entry.expiresAt = 0;
}

export function resetAuth(): void {
  accessTokens.clear();
  refreshTokens.clear();
  saveRefreshTokens();
}
