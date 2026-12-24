import { beforeEach, describe, expect, it } from 'vitest';
import { api, ApiError } from '@/server/api/client';
import { cartDto, loginResponseDto, orderDto, pageDto, productDto } from '@/server/api/contract';
import { resetMockBackend } from '@/server/mock/backend';

beforeEach(() => {
  resetMockBackend();
});

const products = pageDto(productDto);
const CART = { 'x-cart-id': '0b6f3c1e-1111-4222-8333-944445555666' };

describe('mock backend, through the real client and contract', () => {
  it('searches, filters and sorts the catalogue', async () => {
    const books = await api('/products', products, {
      query: { category: 'books', sort: 'price,asc' },
    });
    expect(books.page.totalElements).toBe(8);
    const prices = books.content.map((p) => Number(p.price.amount));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    const kettle = await api('/products', products, { query: { q: 'electric kettle' } });
    expect(kettle.content.map((p) => p.slug)).toEqual(['brewmate-electric-kettle-1-5-l']);
  });

  it('pages with Spring-style page metadata', async () => {
    const page = await api('/products', products, { query: { size: 12, page: 3 } });
    expect(page.page).toEqual({ size: 12, number: 3, totalElements: 48, totalPages: 4 });
    expect(page.content).toHaveLength(12);
  });

  it('answers unknown products with a Problem Details 404', async () => {
    const error = await api('/products/nope', productDto).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, problem: { code: 'PRODUCT_NOT_FOUND' } });
  });

  it('keeps a cart per cart id, merges lines and totals exactly', async () => {
    const kurta = await api('/products/classic-cotton-kurta', productDto); // ₹899, 150 in stock
    await api('/cart/items', cartDto, {
      method: 'POST',
      headers: CART,
      body: { productId: kurta.id, quantity: 1 },
    });
    const cart = await api('/cart/items', cartDto, {
      method: 'POST',
      headers: CART,
      body: { productId: kurta.id, quantity: 2 },
    });
    expect(cart.items).toHaveLength(1);
    expect(cart.itemCount).toBe(3);
    expect(cart.subtotal.amount).toBe('2697.00'); // 3 × ₹899
    expect(cart.shipping.amount).toBe('0.00'); // free over ₹499
  });

  it('refuses more than the stock, with a reason', async () => {
    const product = await api('/products/clean-react', productDto); // 1 in stock
    const error = await api('/cart/items', cartDto, {
      method: 'POST',
      headers: CART,
      body: { productId: product.id, quantity: 2 },
    }).catch((e: unknown) => e);
    expect(error).toMatchObject({ status: 409, problem: { code: 'INSUFFICIENT_STOCK' } });
  });

  it('protects orders with a bearer token', async () => {
    await expect(api('/orders', pageDto(orderDto))).rejects.toMatchObject({ status: 401 });
    const bad = await api('/auth/login', loginResponseDto, {
      method: 'POST',
      body: { email: 'rohit@example.com', password: 'nope' },
    }).catch((e: unknown) => e);
    expect(bad).toMatchObject({ status: 401, problem: { code: 'BAD_CREDENTIALS' } });

    const login = await api('/auth/login', loginResponseDto, {
      method: 'POST',
      body: { email: 'Rohit@Example.com', password: 'ekart-demo-2026' },
    });
    const orders = await api('/orders', pageDto(orderDto), {
      headers: { authorization: `Bearer ${login.accessToken}` },
    });
    expect(orders.content.map((o) => o.number)).toContain('EK-2026-118904');
  });
});
