import { describe, expect, it, vi } from 'vitest';

vi.mock('next/server', () => ({ connection: vi.fn(async () => undefined) }));
const { GET } = await import('./route');

describe('GET /api/health', () => {
  it('answers ok with the version, uncached', async () => {
    vi.stubEnv('APP_VERSION', '0.4.0+abc1234');
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({
      status: 'ok',
      service: 'my-ekart-storefront',
      version: '0.4.0+abc1234',
    });
    vi.unstubAllEnvs();
  });
});
