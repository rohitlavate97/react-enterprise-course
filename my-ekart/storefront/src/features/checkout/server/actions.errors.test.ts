import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCookieJar, formData, redirectTarget, type CookieJar } from '@/test/next';
import type * as Client from '@/shared/api/client';
import { api, ApiError } from '@/shared/api/client';
import { placeOrder } from './actions';

let jar: CookieJar;
vi.mock('next/headers', () => ({ cookies: async () => jar }));
vi.mock('@/features/auth/server', () => ({
  requireSession: vi.fn(async () => ({
    userId: 'u',
    fullName: 'R',
    email: 'r@x.in',
    accessToken: 't',
  })),
}));
vi.mock('@/shared/api/client', async (original) => ({
  ...(await original<typeof Client>()),
  api: vi.fn(),
}));

const FIELDS = {
  fullName: 'Rohit Patil',
  line1: '12 Station Road',
  city: 'Ichalkaranji',
  pincode: '416115',
  phone: '9876543210',
  idempotencyKey: '7d3c1e2f-5a4b-4c6d-8e9f-0a1b2c3d4e5f',
};
const idle = { status: 'idle' as const };
const problem = (status: number, code: string, title: string) =>
  new ApiError(status, { status, code, title });

beforeEach(() => {
  jar = createCookieJar({ ekart_cart: '0b6f3c1e-1111-4222-8333-944445555666' });
  vi.mocked(api).mockReset();
});

describe('placeOrder – backend failures', () => {
  it('sends an expired backend session to sign in again', async () => {
    vi.mocked(api).mockRejectedValue(problem(401, 'UNAUTHENTICATED', 'Authentication required'));
    const error: unknown = await placeOrder(idle, formData(FIELDS)).catch((e: unknown) => e);
    expect(redirectTarget(error)).toBe('/login?next=/checkout');
  });

  it('shows a business error from the backend, keeping the address', async () => {
    vi.mocked(api).mockRejectedValue(problem(409, 'INSUFFICIENT_STOCK', 'Not enough stock'));
    expect(await placeOrder(idle, formData(FIELDS))).toMatchObject({
      status: 'error',
      message: 'Not enough stock',
      values: { city: 'Ichalkaranji' },
    });
  });

  it('says nothing was charged when the backend fails', async () => {
    vi.mocked(api).mockRejectedValue(new Error('connect ECONNREFUSED'));
    vi.spyOn(console, 'log').mockImplementation(() => undefined); // the logger's error line
    expect(await placeOrder(idle, formData(FIELDS))).toMatchObject({
      message: 'We could not place your order. Nothing was charged. Please try again.',
    });
  });

  it('reports a missing cart cookie without calling the backend', async () => {
    jar = createCookieJar();
    expect(await placeOrder(idle, formData(FIELDS))).toMatchObject({
      message: 'Your cart is empty.',
    });
    expect(api).not.toHaveBeenCalled();
  });
});
