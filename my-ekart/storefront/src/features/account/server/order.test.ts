import { beforeEach, describe, expect, it, vi } from 'vitest';
import type * as Client from '@/shared/api/client';
import { api, ApiError } from '@/shared/api/client';
import { getMyOrder } from './order';

vi.mock('@/features/auth/server', () => ({
  requireSession: vi.fn(async () => ({
    userId: 'u',
    fullName: 'R',
    email: 'r@x.in',
    accessToken: 'tok',
  })),
}));
vi.mock('@/shared/api/client', async (original) => ({
  ...(await original<typeof Client>()),
  api: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(api).mockReset();
});

describe('getMyOrder', () => {
  it('returns the order with the total in paise, using the session token', async () => {
    vi.mocked(api).mockResolvedValue({
      id: 'o-9',
      number: 'EK-2026-130001',
      status: 'PAID',
      placedAt: '2026-12-28T09:00:00Z',
      total: { amount: '899.00', currency: 'INR' },
      itemCount: 1,
    });
    expect(await getMyOrder('o-9', '/checkout/complete?order=o-9')).toMatchObject({
      status: 'PAID',
      total: 89_900,
    });
    expect(vi.mocked(api).mock.calls[0]?.[0]).toBe('/orders/o-9');
    expect(vi.mocked(api).mock.calls[0]?.[2]).toMatchObject({
      headers: { authorization: 'Bearer tok' },
    });
  });

  it('returns null for a missing (or someone else’s) order, and rethrows other errors', async () => {
    vi.mocked(api).mockRejectedValueOnce(
      new ApiError(404, { status: 404, title: 'Order not found' }),
    );
    expect(await getMyOrder('x', '/')).toBeNull();
    vi.mocked(api).mockRejectedValueOnce(new ApiError(500, { status: 500, title: 'Boom' }));
    await expect(getMyOrder('x', '/')).rejects.toThrow('Boom');
  });
});
