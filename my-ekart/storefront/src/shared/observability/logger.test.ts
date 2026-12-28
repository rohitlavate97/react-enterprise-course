import { describe, expect, it } from 'vitest';
import { createLogger, redact } from '@/shared/observability/logger';

describe('logger', () => {
  it('writes one JSON line with time, level, service and fields', () => {
    const lines: string[] = [];
    const log = createLogger({
      write: (l) => lines.push(l),
      now: () => new Date('2026-12-28T08:00:00Z'),
    });
    log.info('cart.add', { productId: 'p-1', quantity: 2 });
    expect(JSON.parse(lines[0] ?? '')).toEqual({
      time: '2026-12-28T08:00:00.000Z',
      level: 'info',
      service: 'my-ekart-storefront',
      message: 'cart.add',
      productId: 'p-1',
      quantity: 2,
    });
  });

  it('never writes secrets or personal data, however deep', () => {
    expect(
      redact({
        email: 'rohit@example.com',
        nested: { accessToken: 't', items: [{ password: 'x', sku: 'ok' }] },
      }),
    ).toEqual({
      email: '[redacted]',
      nested: { accessToken: '[redacted]', items: [{ password: '[redacted]', sku: 'ok' }] },
    });
  });

  it('respects the minimum level', () => {
    const lines: string[] = [];
    const log = createLogger({ write: (l) => lines.push(l), minLevel: 'warn' });
    log.info('ignored');
    log.error('kept');
    expect(lines).toHaveLength(1);
  });
});
