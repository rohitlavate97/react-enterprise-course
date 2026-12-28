import { beforeEach, describe, expect, it } from 'vitest';
import { api, ApiError } from '@/shared/api/client';
import { cartDto, checkoutResponseDto, loginResponseDto, orderDto } from '@/shared/api/contract';
import { handleMock, resetMockBackend } from './backend';
import { completePaymentSession, resetPaymentProvider } from './payment-provider';
import { sign, webhookSecret } from './signature';
import { deliverWebhook } from './webhook-delivery';

const CART = '0b6f3c1e-1111-4222-8333-944445555666';
const KEY = 'a3b0c442-98fc-4c14-9a3f-2b0b6d1f0001';
const ADDRESS = {
  fullName: 'Rohit Patil',
  line1: '12 Station Road',
  city: 'Ichalkaranji',
  pincode: '416115',
  phone: '9876543210',
};

async function signIn(email = 'rohit@example.com') {
  const { accessToken } = await api('/auth/login', loginResponseDto, {
    method: 'POST',
    body: { email, password: 'ekart-demo-2026' },
  });
  return { authorization: `Bearer ${accessToken}` };
}

async function fillCart() {
  const kurta = (
    await handleMock({
      method: 'GET',
      path: '/products/classic-cotton-kurta',
      query: new URLSearchParams(),
      headers: new Headers(),
    })
  ).body as { id: string };
  await api('/cart/items', cartDto, {
    method: 'POST',
    headers: { 'x-cart-id': CART },
    body: { productId: kurta.id, quantity: 2 },
  });
}

const checkout = (auth: Record<string, string>, key = KEY, address: object = ADDRESS) =>
  api('/checkout', checkoutResponseDto, {
    method: 'POST',
    headers: { ...auth, 'x-cart-id': CART, 'idempotency-key': key },
    body: { shippingAddress: address },
  });

beforeEach(() => {
  resetMockBackend();
  resetPaymentProvider();
});

describe('checkout (mock backend, through the real client and contract)', () => {
  it('creates a pending order for the server-side cart total and a payment session', async () => {
    const auth = await signIn();
    await fillCart();
    const { order, payment } = await checkout(auth);
    expect(order).toMatchObject({
      status: 'PENDING_PAYMENT',
      itemCount: 2,
      total: { amount: '1798.00' },
    });
    expect(payment.redirectUrl).toBe(`/sim-pay/${payment.sessionId}`);
  });

  it('returns the same order for a retried request with the same key', async () => {
    const auth = await signIn();
    await fillCart();
    const first = await checkout(auth);
    const retry = await checkout(auth);
    expect(retry.order.id).toBe(first.order.id);
    const orders = (
      await handleMock({
        method: 'GET',
        path: '/orders',
        query: new URLSearchParams(),
        headers: new Headers(auth),
      })
    ).body as {
      content: unknown[];
    };
    expect(orders.content).toHaveLength(4); // 3 seed orders + exactly one new
  });

  it('refuses a key reused for a different request', async () => {
    const auth = await signIn();
    await fillCart();
    await checkout(auth);
    await expect(checkout(auth, KEY, { ...ADDRESS, city: 'Kolhapur' })).rejects.toMatchObject({
      status: 422,
      problem: { code: 'IDEMPOTENCY_KEY_REUSED' },
    });
  });

  it('requires a key, a signed-in user and a non-empty cart', async () => {
    const auth = await signIn();
    await expect(checkout(auth, 'short')).rejects.toMatchObject({ status: 400 });
    await expect(checkout({})).rejects.toMatchObject({ status: 401 });
    await expect(checkout(auth)).rejects.toMatchObject({
      status: 409,
      problem: { code: 'CART_EMPTY' },
    });
  });

  it('marks the order paid on a signed success webhook and empties the cart', async () => {
    const auth = await signIn();
    await fillCart();
    const { order, payment } = await checkout(auth);
    const hook = completePaymentSession(payment.sessionId, 'succeeded');
    if (!hook) throw new Error('session not open');
    expect((await deliverWebhook(hook.rawBody, hook.signature)).status).toBe(200);
    expect(await api(`/orders/${order.id}`, orderDto, { headers: auth })).toMatchObject({
      status: 'PAID',
    });
    expect((await api('/cart', cartDto, { headers: { 'x-cart-id': CART } })).itemCount).toBe(0);
  });

  it('processes a duplicate delivery once', async () => {
    const auth = await signIn();
    await fillCart();
    const { payment } = await checkout(auth);
    const hook = completePaymentSession(payment.sessionId, 'succeeded');
    if (!hook) throw new Error('session not open');
    await deliverWebhook(hook.rawBody, hook.signature);
    expect((await deliverWebhook(hook.rawBody, hook.signature)).body).toEqual({
      received: true,
      duplicate: true,
    });
    expect(completePaymentSession(payment.sessionId, 'failed')).toBeNull(); // a session completes once
  });

  it('keeps the cart when the payment fails', async () => {
    const auth = await signIn();
    await fillCart();
    const { order, payment } = await checkout(auth);
    const hook = completePaymentSession(payment.sessionId, 'failed');
    if (!hook) throw new Error('session not open');
    await deliverWebhook(hook.rawBody, hook.signature);
    expect(await api(`/orders/${order.id}`, orderDto, { headers: auth })).toMatchObject({
      status: 'PAYMENT_FAILED',
    });
    expect((await api('/cart', cartDto, { headers: { 'x-cart-id': CART } })).itemCount).toBe(2);
  });

  it('refuses forged and tampered webhooks', async () => {
    const auth = await signIn();
    await fillCart();
    const { order } = await checkout(auth);
    const forged = JSON.stringify({
      id: 'evt_x',
      type: 'payment.succeeded',
      data: { orderId: order.id, amount: '1798.00' },
    });
    expect((await deliverWebhook(forged, sign(forged, 'guessed-secret'))).status).toBe(400);
    const cheap = JSON.stringify({
      id: 'evt_y',
      type: 'payment.succeeded',
      data: { orderId: order.id, amount: '1.00' },
    });
    expect((await deliverWebhook(cheap, sign(cheap, webhookSecret()))).status).toBe(422); // validly signed, wrong amount
    expect(await api(`/orders/${order.id}`, orderDto, { headers: auth })).toMatchObject({
      status: 'PENDING_PAYMENT',
    });
  });

  it("hides another customer's order", async () => {
    const rohit = await signIn();
    await fillCart();
    const { order } = await checkout(rohit);
    const asha = await signIn('asha@example.com');
    const error: unknown = await api(`/orders/${order.id}`, orderDto, { headers: asha }).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404 });
  });
});

describe('payment redirect validation (contract)', () => {
  const response = (redirectUrl: string) => ({
    order: {
      id: 'o',
      number: 'EK-1',
      status: 'PENDING_PAYMENT',
      placedAt: '2026-12-28T09:00:00Z',
      total: { amount: '1.00', currency: 'INR' },
      itemCount: 1,
    },
    payment: { sessionId: 'ps_1', redirectUrl },
  });
  it.each(['/sim-pay/ps_1', 'https://pay.example/c/1', 'http://localhost:8080/sim-pay/ps_1'])(
    'accepts %s',
    (url) => {
      expect(checkoutResponseDto.safeParse(response(url)).success).toBe(true);
    },
  );
  it.each([
    'javascript:alert(1)',
    '//evil.example/x',
    'http://evil.example/x',
    'data:text/html,hi',
  ])('refuses %s', (url) => {
    expect(checkoutResponseDto.safeParse(response(url)).success).toBe(false);
  });
});
