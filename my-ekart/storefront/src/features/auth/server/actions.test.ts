import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCookieJar, formData, redirectTarget, type CookieJar } from '@/test/next';
import { login, logout } from '@/features/auth/server/actions';
import { decryptSession, SESSION_COOKIE } from '@/features/auth/server/session';
import { resetMockBackend } from '@/mock/backend';

let jar: CookieJar;
vi.mock('next/headers', () => ({ cookies: async () => jar }));

beforeEach(() => {
  jar = createCookieJar();
  resetMockBackend();
});

/** Runs an action that should redirect and returns where it went. */
async function redirectOf(action: Promise<unknown>): Promise<string | undefined> {
  try {
    await action;
  } catch (error) {
    return redirectTarget(error);
  }
  throw new Error('expected a redirect');
}

describe('login (Server Action)', () => {
  it('reports invalid fields and keeps the email', async () => {
    const state = await login({}, formData({ email: 'not-an-email', password: '' }));
    expect(state).toEqual({
      email: 'not-an-email',
      fieldErrors: { email: 'Enter a valid email address.', password: 'Enter your password.' },
    });
    expect(jar.value(SESSION_COOKIE)).toBeUndefined();
  });

  it('uses one message for a wrong password, so accounts cannot be discovered', async () => {
    const wrongPassword = await login(
      {},
      formData({ email: 'rohit@example.com', password: 'nope' }),
    );
    const unknownUser = await login(
      {},
      formData({ email: 'nobody@example.com', password: 'nope' }),
    );
    expect(wrongPassword.error).toBe('That email and password do not match.');
    expect(unknownUser.error).toBe(wrongPassword.error);
  });

  it('creates an encrypted httpOnly session and redirects to a safe next path', async () => {
    const target = await redirectOf(
      login(
        {},
        formData({ email: 'rohit@example.com', password: 'ekart-demo-2026', next: '/cart' }),
      ),
    );
    expect(target).toBe('/cart');
    expect(jar.options(SESSION_COOKIE)).toMatchObject({ httpOnly: true, sameSite: 'lax' });
    await expect(decryptSession(jar.value(SESSION_COOKIE))).resolves.toMatchObject({
      email: 'rohit@example.com',
      fullName: 'Rohit Patil',
    });
  });

  it('ignores an off-site next parameter', async () => {
    const target = await redirectOf(
      login(
        {},
        formData({
          email: 'rohit@example.com',
          password: 'ekart-demo-2026',
          next: '//evil.example',
        }),
      ),
    );
    expect(target).toBe('/account');
  });
});

describe('logout', () => {
  it('deletes the session and goes home', async () => {
    jar.set(SESSION_COOKIE, 'anything');
    expect(await redirectOf(logout())).toBe('/');
    expect(jar.value(SESSION_COOKIE)).toBeUndefined();
  });
});
