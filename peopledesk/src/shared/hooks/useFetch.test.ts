import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useFetch } from '@/shared/hooks/useFetch';
import { mockFetch } from '@/test/mockFetch';

const asStrings = (data: unknown): string[] => data as string[];

describe('useFetch', () => {
  it('starts loading, then succeeds', async () => {
    mockFetch({ body: ['a', 'b'] });
    const { result } = renderHook(() => useFetch('/letters', asStrings));

    expect(result.current.state).toEqual({ status: 'loading' });
    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: ['a', 'b'] });
    });
  });

  it('reports HTTP errors with a user-facing message', async () => {
    mockFetch({ status: 500 });
    const { result } = renderHook(() => useFetch('/letters', asStrings));
    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'error',
        message: 'The server had a problem (HTTP 500). Please try again.',
      });
    });
  });

  it('reload goes back to loading and fetches again', async () => {
    const fetchSpy = mockFetch({ status: 503 }, { body: ['ok'] });
    const { result } = renderHook(() => useFetch('/letters', asStrings));
    await waitFor(() => {
      expect(result.current.state.status).toBe('error');
    });

    act(() => {
      result.current.reload();
    });
    expect(result.current.state).toEqual({ status: 'loading' });

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: ['ok'] });
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('aborts the request when the component unmounts', () => {
    const fetchSpy = mockFetch({ body: [] });
    const { unmount } = renderHook(() => useFetch('/letters', asStrings));
    const signal = fetchSpy.mock.calls[0]?.[1]?.signal;
    unmount();
    expect(signal?.aborted).toBe(true);
  });

  it('ignores the old response when the URL changes (no race condition)', async () => {
    mockFetch({ body: ['first'] }, { body: ['second'] });
    const { result, rerender } = renderHook(({ url }) => useFetch(url, asStrings), {
      initialProps: { url: '/first' },
    });
    rerender({ url: '/second' });

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: ['second'] });
    });
  });
});
