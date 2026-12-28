import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCookieJar, formData, redirectTarget, type CookieJar } from '@/test/next';
import { addToCart } from '@/features/cart/server/actions';
import { login } from '@/features/auth/server/actions';
import { getProduct } from '@/features/catalogue/server/catalog';
import { getMyOrders } from '@/features/account/server';
import { resetMockBackend } from '@/mock/backend';
import { resetPaymentProvider } from '@/mock/payment-provider';
import { placeOrder } from './actions';

let jar: CookieJar;
vi.mock('next/headers', () => ({ cookies: async () => jar }));
vi.mock('next/cache', () => ({ refresh: vi.fn(), cacheLife: vi.fn(), cacheTag: vi.fn() }));

const idle = { status: 'idle' as const };
const ADDRESS = {
  fullName: 'Rohit Patil',
  line1: '12 Station Road',
  city: 'Ichalkaranji',
  pincode: '416115',
  phone: '+91 98765 43210',
};
const KEY = '7d3c1e2f-5a4b-4c6d-8e9f-0a1b2c3d4e5f';

async function redirectOf(action: Promise<unknown>) {
  try {
    await action;
  } catch (error) {
    return redirectTarget(error);
  }
  throw new Error('expected a redirect');
}

beforeEach(async () => {
  jar = createCookieJar();
  resetMockBackend();
  resetPaymentProvider();
  await redirectOf(
    login(
      {},
      formData({ email: 'rohit@example.com', password: 'ekart-demo-2026', next: '/checkout' }),
    ),
  );
});

async function fillCart() {
  const kurta = await getProduct('classic-cotton-kurta');
  await addToCart({ status: 'idle' }, formData({ productId: kurta?.id ?? '', quantity: '1' }));
}

describe('placeOrder (Server Action)', () => {
  it('creates the order and redirects to the payment page', async () => {
    await fillCart();
    const target = await redirectOf(
      placeOrder(idle, formData({ ...ADDRESS, idempotencyKey: KEY })),
    );
    expect(target).toMatch(/^\/sim-pay\/ps_[0-9a-f]{32}$/);
    const { orders } = await getMyOrders();
    expect(orders[0]).toMatchObject({ status: 'PENDING_PAYMENT', total: 89_900 });
  });

  it('a double submit with the same key creates one order', async () => {
    await fillCart();
    const first = await redirectOf(placeOrder(idle, formData({ ...ADDRESS, idempotencyKey: KEY })));
    const second = await redirectOf(
      placeOrder(idle, formData({ ...ADDRESS, idempotencyKey: KEY })),
    );
    expect(second).toBe(first);
    expect((await getMyOrders()).orders.filter((o) => o.status === 'PENDING_PAYMENT')).toHaveLength(
      1,
    );
  });

  it('returns field errors and keeps what was typed', async () => {
    await fillCart();
    const state = await placeOrder(
      idle,
      formData({ ...ADDRESS, pincode: '01234', phone: '12345', idempotencyKey: KEY }),
    );
    expect(state).toMatchObject({
      status: 'error',
      fieldErrors: {
        pincode: 'Enter a 6-digit PIN code.',
        phone: 'Enter a 10-digit mobile number.',
      },
      values: { pincode: '01234', city: 'Ichalkaranji' },
    });
  });

  it('refuses a missing or malformed idempotency key', async () => {
    await fillCart();
    expect(await placeOrder(idle, formData({ ...ADDRESS, idempotencyKey: 'x' }))).toMatchObject({
      message: 'Please reload the page and try again.',
    });
  });

  it('reports an empty cart', async () => {
    expect(await placeOrder(idle, formData({ ...ADDRESS, idempotencyKey: KEY }))).toMatchObject({
      status: 'error',
      message: 'Your cart is empty.',
    });
  });
});
