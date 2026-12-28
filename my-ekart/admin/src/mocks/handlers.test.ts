import { describe, expect, it } from 'vitest';
import { STAFF_EMAIL, type Role } from '@/test/renderApp';
import seed from './products.json';

const P1 = seed[0]?.id ?? '';

/**
 * Calls the API directly, with no UI, the way an attacker would with a
 * stolen token or a hand-written request. Every refusal here proves the rule
 * is enforced by the server, not just by a hidden button.
 */
async function tokenFor(role: Role) {
  const res = await fetch(`${location.origin}/api/v1/admin/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: STAFF_EMAIL[role], password: 'admin-demo-2026' }),
  });
  return ((await res.json()) as { accessToken: string }).accessToken;
}

async function call(role: Role | null, method: string, path: string, body?: unknown) {
  const token = role ? await tokenFor(role) : undefined;
  return fetch(`${location.origin}/api/v1/admin${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token && { authorization: `Bearer ${token}` }),
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
}

describe('server-side authorisation', () => {
  it('refuses requests without a token', async () => {
    expect((await call(null, 'GET', '/products')).status).toBe(401);
  });

  it.each([
    ['SUPPORT', 'PATCH', `/products/${P1}`, { stock: 1 }],
    ['CATALOG_EDITOR', 'GET', '/orders', undefined],
    ['CATALOG_EDITOR', 'POST', '/orders/ord-1/refund', undefined],
    ['CATALOG_MANAGER', 'POST', '/orders/ord-1/refund', undefined],
    ['SUPPORT', 'GET', '/audit', undefined],
    ['CATALOG_MANAGER', 'GET', '/users', undefined],
  ] as const)('%s %s %s → 403', async (role, method, path, body) => {
    const res = await call(role, method, path, body);
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ code: 'MISSING_PERMISSION' });
  });

  it('lets an editor change stock but not price (field-level rule)', async () => {
    expect((await call('CATALOG_EDITOR', 'PATCH', `/products/${P1}`, { stock: 5 })).status).toBe(
      200,
    );
    const res = await call('CATALOG_EDITOR', 'PATCH', `/products/${P1}`, {
      price: { amount: '1.00', currency: 'INR' },
    });
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ detail: 'Changing a price requires product:price.' });
  });

  it('writes an audit entry for each change, attributed to the caller', async () => {
    await call('CATALOG_MANAGER', 'PATCH', `/products/${P1}`, { stock: 7 });
    await call('SUPPORT', 'POST', '/orders/ord-1/refund');
    const entries = (await (await call('ADMIN', 'GET', '/audit')).json()) as {
      actor: string;
      action: string;
    }[];
    expect(entries.map((e) => [e.actor, e.action])).toEqual([
      ['Sana Qureshi', 'order.refunded'],
      ['Meera Joshi', 'product.updated'],
    ]);
  });

  it('refuses a second refund', async () => {
    expect((await call('SUPPORT', 'POST', '/orders/ord-1/refund')).status).toBe(200);
    expect((await call('SUPPORT', 'POST', '/orders/ord-1/refund')).status).toBe(409);
  });
});
