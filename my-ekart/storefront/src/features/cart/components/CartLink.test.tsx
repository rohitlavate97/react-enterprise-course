// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CartLink } from '@/features/cart/components/CartLink';
import { EMPTY_CART } from '@/features/cart/server/cart';

vi.mock('@/features/cart/server/cart', () => ({
  EMPTY_CART: { items: [], subtotal: 0, shipping: 0, total: 0, itemCount: 0 },
  getCart: vi.fn(async () => ({ ...EMPTY_CART, itemCount: 3 })),
}));

/*
 * An async Server Component is an async function that returns JSX. With its
 * data module mocked, call it, await the element and render that. This works
 * for leaf components; a tree of nested async components is better covered
 * by an end-to-end test against the real server.
 */
describe('CartLink (Server Component)', () => {
  it('links to the cart with an accessible item count', async () => {
    render(await CartLink());
    const link = screen.getByRole('link', { name: 'Cart 3 items' });
    expect(link).toHaveAttribute('href', '/cart');
  });
});
