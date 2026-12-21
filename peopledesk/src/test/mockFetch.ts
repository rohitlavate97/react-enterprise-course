import { vi } from 'vitest';

interface MockResponse {
  body?: unknown;
  status?: number;
}

/**
 * Replace global fetch with a mock that answers each call with the next
 * response in the list (the last one repeats). Restored automatically after
 * each test by `restoreMocks: true` in the Vitest config.
 *
 * Phase 10 replaces this with Mock Service Worker, which intercepts at the
 * network level and works for any HTTP client.
 */
export function mockFetch(...responses: MockResponse[]) {
  let call = 0;
  return vi.spyOn(globalThis, 'fetch').mockImplementation((_input, init) => {
    const { body = null, status = 200 } = responses[Math.min(call, responses.length - 1)] ?? {};
    call += 1;
    if (init?.signal?.aborted) {
      return Promise.reject(new DOMException('Aborted', 'AbortError'));
    }
    return Promise.resolve(
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
  });
}

/** A fetch mock that fails at the network level (offline, DNS, CORS). */
export function mockFetchNetworkError() {
  return vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
}
