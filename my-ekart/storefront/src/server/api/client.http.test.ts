import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';
import { api, ApiError } from '@/server/api/client';
import { productDto } from '@/server/api/contract';

/*
 * With EKART_API_URL set, the client really calls fetch. MSW intercepts those
 * requests at the network layer, so this tests the HTTP path (URL building,
 * headers, status handling, contract validation) as Phase 20 will use it.
 */
const BASE = 'http://backend.test';
const product = {
  id: '6e0c0001-1b2a-4c3d-9e8f-000000000001',
  slug: 'boltune-wireless-earbuds-pro',
  name: 'Boltune Wireless Earbuds Pro',
  category: 'electronics',
  description: 'Active noise cancelling',
  price: { amount: '2999.00', currency: 'INR' },
  mrp: { amount: '3450.00', currency: 'INR' },
  rating: 4.3,
  reviewCount: 1842,
  image: '/products/boltune-wireless-earbuds-pro.png',
  createdAt: '2026-02-02T10:00:00Z',
};

const server = setupServer();
beforeAll(() => {
  // MSW 3 renamed onUnhandledRequest to onUnhandledFrame.
  server.listen({ onUnhandledFrame: 'error' });
  vi.stubEnv('EKART_API_URL', BASE);
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
  vi.unstubAllEnvs();
});

describe('api() over HTTP', () => {
  it('builds the URL, drops empty params, sends JSON and validates the response', async () => {
    let seen: { url: string; contentType: string | null; body: unknown } | undefined;
    server.use(
      http.post(`${BASE}/api/v1/cart/items`, async ({ request }) => {
        seen = {
          url: request.url,
          contentType: request.headers.get('content-type'),
          body: await request.json(),
        };
        return HttpResponse.json(product);
      }),
    );
    await api('/cart/items', productDto, {
      method: 'POST',
      query: { a: 1, b: '', c: undefined },
      body: { quantity: 2 },
    });
    expect(seen).toEqual({
      url: `${BASE}/api/v1/cart/items?a=1`,
      contentType: 'application/json',
      body: { quantity: 2 },
    });
  });

  it('turns Problem Details into an ApiError', async () => {
    server.use(
      http.get(`${BASE}/api/v1/products/nope`, () =>
        HttpResponse.json(
          { title: 'Product not found', status: 404, code: 'PRODUCT_NOT_FOUND' },
          { status: 404 },
        ),
      ),
    );
    await expect(api('/products/nope', productDto)).rejects.toMatchObject({
      status: 404,
      problem: { code: 'PRODUCT_NOT_FOUND' },
    });
  });

  it('copes with an error page that is not JSON, like a proxy 502', async () => {
    server.use(
      http.get(
        `${BASE}/api/v1/categories`,
        () => new HttpResponse('<h1>Bad gateway</h1>', { status: 502 }),
      ),
    );
    const error = await api('/categories', productDto).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 502, problem: { title: 'Request failed' } });
  });

  it('refuses a response that breaks the contract instead of rendering wrong prices', async () => {
    server.use(
      http.get(`${BASE}/api/v1/products/x`, () =>
        HttpResponse.json({ ...product, price: { amount: 2999, currency: 'INR' } }),
      ),
    );
    await expect(api('/products/x', productDto)).rejects.toBeInstanceOf(ZodError);
  });
});
