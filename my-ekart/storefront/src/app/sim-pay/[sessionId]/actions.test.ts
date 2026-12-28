import { refresh } from 'next/cache';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { formData, redirectTarget } from '@/test/next';
import { handleMock, resetMockBackend } from '@/mock/backend';
import { resetPaymentProvider } from '@/mock/payment-provider';
import { completePayment } from './actions';

vi.mock('next/cache', () => ({ refresh: vi.fn() }));

const CART = '0b6f3c1e-1111-4222-8333-944445555666';
const call = (
  method: 'GET' | 'POST',
  path: string,
  headers: Record<string, string> = {},
  body?: unknown,
) =>
  handleMock({ method, path, query: new URLSearchParams(), headers: new Headers(headers), body });

async function pendingOrder() {
  const login = (
    await call(
      'POST',
      '/auth/login',
      {},
      { email: 'asha@example.com', password: 'ekart-demo-2026' },
    )
  ).body as {
    accessToken: string;
  };
  const auth = { authorization: `Bearer ${login.accessToken}` };
  const kurta = (await call('GET', '/products/classic-cotton-kurta')).body as { id: string };
  await call('POST', '/cart/items', { 'x-cart-id': CART }, { productId: kurta.id, quantity: 1 });
  const res = (
    await call(
      'POST',
      '/checkout',
      { ...auth, 'x-cart-id': CART, 'idempotency-key': 'k'.repeat(20) },
      {
        shippingAddress: {
          fullName: 'Asha',
          line1: '4 MG Road',
          city: 'Kolhapur',
          pincode: '416001',
          phone: '9822012345',
        },
      },
    )
  ).body as { order: { id: string }; payment: { sessionId: string } };
  return { auth, ...res };
}

async function redirectOf(action: Promise<unknown>) {
  const error: unknown = await action.catch((e: unknown) => e);
  return redirectTarget(error);
}

beforeEach(() => {
  resetMockBackend();
  resetPaymentProvider();
  vi.mocked(refresh).mockClear();
});

describe('completePayment (SIMULATED provider)', () => {
  it('delivers the signed webhook, refreshes the layout, and returns the customer', async () => {
    const { auth, order, payment } = await pendingOrder();
    const target = await redirectOf(
      completePayment(formData({ sessionId: payment.sessionId, outcome: 'succeeded' })),
    );
    expect(target).toBe(`/checkout/complete?order=${order.id}`);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect((await call('GET', `/orders/${order.id}`, auth)).body).toMatchObject({ status: 'PAID' });
  });

  it('treats anything but "succeeded" as a decline', async () => {
    const { auth, order, payment } = await pendingOrder();
    await redirectOf(
      completePayment(formData({ sessionId: payment.sessionId, outcome: 'whatever' })),
    );
    expect((await call('GET', `/orders/${order.id}`, auth)).body).toMatchObject({
      status: 'PAYMENT_FAILED',
    });
  });

  it('sends a second press, or an unknown session, to the account page', async () => {
    const { payment } = await pendingOrder();
    await redirectOf(
      completePayment(formData({ sessionId: payment.sessionId, outcome: 'succeeded' })),
    );
    expect(
      await redirectOf(
        completePayment(formData({ sessionId: payment.sessionId, outcome: 'succeeded' })),
      ),
    ).toBe('/account');
    expect(
      await redirectOf(completePayment(formData({ sessionId: 'ps_nope', outcome: 'succeeded' }))),
    ).toBe('/account');
  });

  it('refuses to run against a real backend', async () => {
    vi.stubEnv('EKART_API_URL', 'http://backend:8080');
    await expect(completePayment(formData({ sessionId: 'x' }))).rejects.toThrow(
      'only with the mock backend',
    );
    vi.unstubAllEnvs();
  });
});
