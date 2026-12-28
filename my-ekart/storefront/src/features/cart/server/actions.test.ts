import { refresh } from 'next/cache';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCookieJar, formData, type CookieJar } from '@/test/next';
import { addToCart, updateCartLine } from '@/features/cart/server/actions';
import { CART_COOKIE, getCart } from '@/features/cart/server/cart';
import { getProduct } from '@/features/catalogue/server/catalog';
import { resetMockBackend } from '@/mock/backend';

let jar: CookieJar;
vi.mock('next/headers', () => ({ cookies: async () => jar }));
vi.mock('next/cache', () => ({
  refresh: vi.fn(),
  // getProduct is a 'use cache' function; outside Next.js the directive is
  // ignored and these become no-ops.
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

const idle = { status: 'idle' as const };

beforeEach(() => {
  jar = createCookieJar();
  resetMockBackend();
  vi.mocked(refresh).mockClear();
});

async function product(slug: string) {
  const p = await getProduct(slug);
  if (!p) throw new Error(`missing ${slug}`);
  return p;
}

describe('addToCart (Server Action, against the mock backend)', () => {
  it('creates an httpOnly cart cookie on the first add and refreshes the page', async () => {
    const kurta = await product('classic-cotton-kurta');
    const state = await addToCart(idle, formData({ productId: kurta.id, quantity: '2' }));

    expect(state).toMatchObject({
      status: 'added',
      message: 'Added to cart. 2 items in your cart.',
    });
    expect(jar.value(CART_COOKIE)).toMatch(/^[0-9a-f-]{36}$/);
    expect(jar.options(CART_COOKIE)).toMatchObject({ httpOnly: true, sameSite: 'lax', path: '/' });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect((await getCart()).itemCount).toBe(2);
  });

  it('reuses the cart and adds up quantities', async () => {
    const kurta = await product('classic-cotton-kurta');
    await addToCart(idle, formData({ productId: kurta.id, quantity: '1' }));
    const cartId = jar.value(CART_COOKIE);
    await addToCart(idle, formData({ productId: kurta.id, quantity: '3' }));
    expect(jar.value(CART_COOKIE)).toBe(cartId);
    expect((await getCart()).items).toMatchObject([{ quantity: 4, lineTotal: 359_600 }]);
  });

  it('returns stock problems as state, without refreshing', async () => {
    const book = await product('clean-react'); // 1 in stock
    const state = await addToCart(idle, formData({ productId: book.id, quantity: '2' }));
    expect(state).toMatchObject({ status: 'error', message: 'Only 1 can be ordered.' });
    expect(refresh).not.toHaveBeenCalled();
  });

  it('rejects tampered input before calling the backend', async () => {
    const state = await addToCart(idle, formData({ productId: 'not-a-uuid', quantity: '1' }));
    expect(state).toMatchObject({ status: 'error' });
    const kurta = await product('classic-cotton-kurta');
    expect(await addToCart(idle, formData({ productId: kurta.id, quantity: '500' }))).toMatchObject(
      { status: 'error' },
    );
    expect(jar.value(CART_COOKIE)).toBeUndefined();
  });
});

describe('updateCartLine', () => {
  it('changes a quantity and removes the line at 0', async () => {
    const kurta = await product('classic-cotton-kurta');
    await addToCart(idle, formData({ productId: kurta.id, quantity: '1' }));
    const [line] = (await getCart()).items;
    if (!line) throw new Error('no line');

    await updateCartLine(formData({ lineId: line.id, quantity: '5' }));
    expect((await getCart()).itemCount).toBe(5);

    await updateCartLine(formData({ lineId: line.id, quantity: '0' }));
    expect((await getCart()).items).toEqual([]);
  });

  it('ignores a line that no longer exists (a stale page)', async () => {
    const kurta = await product('classic-cotton-kurta');
    await addToCart(idle, formData({ productId: kurta.id, quantity: '1' }));
    await expect(
      updateCartLine(formData({ lineId: '00000000-0000-4000-8000-000000000000', quantity: '2' })),
    ).resolves.toBeUndefined();
  });
});
