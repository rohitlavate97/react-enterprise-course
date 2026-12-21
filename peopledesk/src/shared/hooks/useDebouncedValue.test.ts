import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';

describe('useDebouncedValue', () => {
  beforeEach(() => {
    vi.useFakeTimers(); // control time instead of waiting for it
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useDebouncedValue('a', 300));
    expect(result.current).toBe('a');
  });

  it('updates only after the value stops changing for the delay', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'as' });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender({ value: 'ash' }); // restarts the timer
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBe('a'); // 400 ms passed, but never 300 ms of quiet

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe('ash');
  });
});
