import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCookieJar, redirectTarget, type CookieJar } from '@/test/next';
import { getCurrentUser, requireSession } from '@/features/auth/server/dal';
import { encryptSession, SESSION_COOKIE } from '@/features/auth/server/session';

let jar: CookieJar;
vi.mock('next/headers', () => ({ cookies: async () => jar }));

const session = {
  userId: '3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e01',
  fullName: 'Rohit Patil',
  email: 'rohit@example.com',
  accessToken: 'secret-backend-token',
};

beforeEach(() => {
  jar = createCookieJar();
});

describe('Data Access Layer', () => {
  it('gives components a narrow user, never the token', async () => {
    jar.set(SESSION_COOKIE, await encryptSession(session, new Date(Date.now() + 60_000)));
    const user = await getCurrentUser();
    expect(user).toEqual({
      id: session.userId,
      fullName: 'Rohit Patil',
      email: 'rohit@example.com',
    });
    expect(JSON.stringify(user)).not.toContain('secret-backend-token');
  });

  it('sends visitors without a valid session to sign in, remembering where they were', async () => {
    jar.set(SESSION_COOKIE, 'tampered');
    const error = await requireSession('/account').catch((e: unknown) => e);
    expect(redirectTarget(error)).toBe('/login?next=%2Faccount');
  });
});
