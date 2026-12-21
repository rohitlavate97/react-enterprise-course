import { describe, expect, it, vi } from 'vitest';
import { fetchJson, HttpError, ResponseShapeError, userMessageFor } from '@/shared/api/fetchJson';
import { mockFetch, mockFetchNetworkError } from '@/test/mockFetch';

const asNumberArray = (data: unknown): number[] => {
  if (!Array.isArray(data)) throw new ResponseShapeError('not an array');
  return data as number[];
};

describe('fetchJson', () => {
  it('returns parsed data for a 2xx response', async () => {
    mockFetch({ body: [1, 2, 3] });
    await expect(fetchJson('/numbers', asNumberArray)).resolves.toEqual([1, 2, 3]);
  });

  it('throws HttpError for non-2xx responses (fetch itself does not)', async () => {
    mockFetch({ status: 404 });
    await expect(fetchJson('/missing', asNumberArray)).rejects.toMatchObject({
      name: 'HttpError',
      status: 404,
    });
  });

  it('treats a non-JSON body (e.g. an HTML page) as a shape error, not a network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<!doctype html><title>App</title>', { status: 200 }),
    );
    await expect(fetchJson('/api/employees', asNumberArray)).rejects.toBeInstanceOf(
      ResponseShapeError,
    );
  });
});

describe('userMessageFor', () => {
  it('explains each failure in user terms', async () => {
    expect(userMessageFor(new HttpError(503, '/x'))).toBe(
      'The server had a problem (HTTP 503). Please try again.',
    );
    expect(userMessageFor(new HttpError(404, '/x'))).toBe(
      'The data could not be found (HTTP 404).',
    );
    expect(userMessageFor(new ResponseShapeError('bad'))).toBe(
      'The server sent data in an unexpected format.',
    );

    mockFetchNetworkError();
    const error: unknown = await fetchJson('/x', asNumberArray).catch((e: unknown) => e);
    expect(userMessageFor(error)).toBe(
      'Could not reach the server. Check your connection and try again.',
    );
  });
});
