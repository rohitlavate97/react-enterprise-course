import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { config, proxy } from '@/proxy';
import { encryptSession, SESSION_COOKIE } from '@/features/auth/server/session';

describe('proxy: CSP and the optimistic sign-in check', () => {
  it('runs for pages, not for static files', () => {
    const pattern = new RegExp(`^${config.matcher[0]?.source ?? ''}$`);
    expect(pattern.test('/products/clean-react')).toBe(true);
    expect(pattern.test('/_next/static/chunks/main.js')).toBe(false);
    expect(pattern.test('/products/clean-react.png')).toBe(false);
    expect(pattern.test('/api/csp-report')).toBe(false);
  });

  it('puts a fresh nonce on strict routes, in the response and for the renderer', async () => {
    const first = await proxy(new NextRequest('http://localhost:3000/cart'));
    const second = await proxy(new NextRequest('http://localhost:3000/cart'));
    const nonceOf = (csp: string | null) => /'nonce-([^']+)'/.exec(csp ?? '')?.[1];
    const nonce = nonceOf(first.headers.get('content-security-policy'));
    expect(nonce).toBeDefined();
    expect(nonce).not.toBe(nonceOf(second.headers.get('content-security-policy')));
    // Next.js reads the nonce from the forwarded request headers.
    expect(first.headers.get('x-middleware-request-x-nonce')).toBe(nonce);
  });

  it('uses the standard policy, without a nonce, on catalogue pages', async () => {
    const response = await proxy(new NextRequest('http://localhost:3000/products/clean-react'));
    expect(response.headers.get('content-security-policy')).toContain("'unsafe-inline'");
    expect(response.headers.get('content-security-policy')).not.toContain('nonce-');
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
