import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { fromQuery, matchAsync, type AsyncState } from '@/shared/async/asyncState';

const describeState = (state: AsyncState<number>) =>
  matchAsync(state, {
    loading: () => 'loading',
    success: (n, refreshing) => `got ${String(n)}${refreshing ? ' (refreshing)' : ''}`,
    error: (e) => `failed: ${e.message}`,
  });

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('AsyncState', () => {
  it('matches every state; idle falls back to loading', () => {
    expect(describeState({ status: 'idle' })).toBe('loading');
    expect(describeState({ status: 'success', data: 3, isRefreshing: true })).toBe(
      'got 3 (refreshing)',
    );
    expect(describeState({ status: 'error', error: new Error('boom') })).toBe('failed: boom');
  });

  it('makes impossible states unwritable', () => {
    // @ts-expect-error – loading has no data
    const bad: AsyncState<number> = { status: 'loading', data: 1 };
    expect(bad.status).toBe('loading');
    expectTypeOf<
      Extract<AsyncState<number>, { status: 'success' }>['data']
    >().toEqualTypeOf<number>();
  });

  it('adapts TanStack Query results, including disabled (idle) queries', async () => {
    const disabled = renderHook(
      () => fromQuery(useQuery({ queryKey: ['x'], queryFn: () => 1, enabled: false })),
      {
        wrapper,
      },
    );
    expect(disabled.result.current.status).toBe('idle');

    const loaded = renderHook(
      () => fromQuery(useQuery({ queryKey: ['y'], queryFn: () => Promise.resolve(42) })),
      {
        wrapper,
      },
    );
    expect(loaded.result.current.status).toBe('loading');
    await waitFor(() => {
      expect(loaded.result.current).toEqual({ status: 'success', data: 42, isRefreshing: false });
    });
  });
});
