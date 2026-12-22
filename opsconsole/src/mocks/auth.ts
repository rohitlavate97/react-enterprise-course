import { db, ROLE_PERMISSIONS } from '@/mocks/data';
import type { components } from '@/api/schema';

type CurrentUser = components['schemas']['CurrentUser'];

/** Server-side session state of the mock API (a real server keeps this in a database). */
const accessTokens = new Map<string, { userId: string; expiresAt: number }>();

/**
 * The mock's refresh-token table, standing in for a server database. Mock-only:
 * a real server never keeps sessions in the browser.
 *
 * Phase 10 kept it in sessionStorage so sessions survived a reload. Phase 12
 * found that this is per TAB: each tab ran its own "server", so a token
 * rotated or revoked in one tab still worked in another. localStorage is
 * shared by every tab of the origin, like a real server's database, and the
 * table is read fresh for every operation, never cached in memory.
 */
const STORE_KEY = 'msw:refresh-tokens';

function loadRefreshTokens(): Map<string, string> {
  try {
    return new Map(
      JSON.parse(window.localStorage.getItem(STORE_KEY) ?? '[]') as [string, string][],
    );
  } catch {
    return new Map();
  }
}

function saveRefreshTokens(tokens: Map<string, string>): void {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([...tokens]));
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
  const tokens = loadRefreshTokens();
  tokens.set(token, userId);
  saveRefreshTokens(tokens);
  return token;
}

/** Single use: a refresh token works once and is replaced (rotation). */
export function consumeRefreshToken(token: string | undefined): string | null {
  if (token === undefined) return null;
  const tokens = loadRefreshTokens();
  const userId = tokens.get(token) ?? null;
  tokens.delete(token);
  saveRefreshTokens(tokens);
  return userId;
}

export function revokeRefreshToken(token: string | undefined): void {
  if (token === undefined) return;
  const tokens = loadRefreshTokens();
  tokens.delete(token);
  saveRefreshTokens(tokens);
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
  saveRefreshTokens(new Map());
}
