import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { config, proxy } from '@/proxy';
import { encryptSession, SESSION_COOKIE } from '@/server/auth/session';

describe('proxy (optimistic sign-in check)', () => {
  it('only runs for account pages', () => {
    expect(config.matcher).toEqual(['/account/:path*']);
  });

  it('redirects a visitor without a session to sign in', async () => {
    const response = await proxy(new NextRequest('http://localhost:3000/account/orders'));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/login?next=%2Faccount%2Forders',
    );
  });

  it('lets a valid session through', async () => {
    const token = await encryptSession(
      { userId: 'u', fullName: 'R', email: 'r@example.com', accessToken: 't' },
      new Date(Date.now() + 60_000),
    );
    const request = new NextRequest('http://localhost:3000/account', {
      headers: { cookie: `${SESSION_COOKIE}=${token}` },
    });
    const response = await proxy(request);
    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });
});
