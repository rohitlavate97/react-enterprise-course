import * as Sentry from '@sentry/react';
import { afterAll, describe, expect, it, vi } from 'vitest';
import {
  identifyUser,
  initMonitoring,
  reportError,
  scrubEvent,
} from '@/shared/observability/monitoring';

/** A transport that keeps envelopes in memory instead of sending them. */
const sent: unknown[] = [];
const memoryTransport = (options: Parameters<typeof Sentry.makeFetchTransport>[0]) =>
  Sentry.createTransport(options, (request) => {
    const body =
      typeof request.body === 'string' ? request.body : new TextDecoder().decode(request.body);
    for (const line of body.split('\n')) {
      try {
        const item = JSON.parse(line) as { exception?: unknown };
        if (item.exception) sent.push(item);
      } catch {
        // envelope headers and binary items
      }
    }
    return Promise.resolve({ statusCode: 200 });
  });

// reportError also logs to the console; keep the test output clean.
vi.spyOn(console, 'error').mockImplementation(() => undefined);

afterAll(async () => {
  await Sentry.close();
});

describe('monitoring', () => {
  it('scrubs personal data and secrets from an event', () => {
    const event = scrubEvent({
      type: undefined,
      message: 'refund failed for rohit@example.com',
      user: { id: 'u-1', email: 'rohit@example.com', ip_address: '1.2.3.4' },
      request: {
        url: 'https://admin.example/orders?email=rohit@example.com',
        headers: { Authorization: 'Bearer x' },
      },
      extra: { accessToken: 't', orderId: 'o-1', note: 'call asha@example.com' },
    });
    expect(event.message).toBe('refund failed for [email]');
    expect(event.user).toEqual({ id: 'u-1' });
    expect(event.request).toEqual({ url: 'https://admin.example/orders', headers: {} });
    expect(event.extra).toEqual({
      accessToken: '[redacted]',
      orderId: 'o-1',
      note: 'call [email]',
    });
  });

  it('does nothing without a DSN', async () => {
    expect(await initMonitoring({ dsn: undefined })).toBe(false);
  });

  it('captures reported errors with tags, scrubbed, through the configured transport', async () => {
    // Reported before the SDK has loaded: queued, then sent once it starts.
    reportError(new Error('early failure'), { feature: 'startup' });
    expect(
      await initMonitoring({
        dsn: 'https://public@o0.ingest.sentry.io/0',
        release: 'admin@0.1.0',
        environment: 'test',
        transport: memoryTransport,
      }),
    ).toBe(true);
    identifyUser({ id: 'u-7', role: 'SUPPORT' });
    reportError(new Error('Refund for asha@example.com failed'), {
      feature: 'orders',
      extra: { token: 'secret' },
    });
    await Sentry.flush(2000);

    expect(sent).toHaveLength(2);
    expect(sent[0]).toMatchObject({ tags: { feature: 'startup' } });
    const event = sent[1] as {
      release: string;
      tags: Record<string, string>;
      user: unknown;
      extra: Record<string, unknown>;
      exception: { values: { value: string }[] };
    };
    expect(event.release).toBe('admin@0.1.0');
    expect(event.tags).toMatchObject({ feature: 'orders', role: 'SUPPORT' });
    expect(event.user).toEqual({ id: 'u-7' });
    expect(event.extra['token']).toBe('[redacted]');
    expect(event.exception.values[0]?.value).toBe('Refund for [email] failed');
  });
});
