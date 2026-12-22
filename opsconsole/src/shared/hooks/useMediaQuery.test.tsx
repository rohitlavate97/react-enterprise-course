import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('subscribes once across re-renders and follows changes (Phase 11 finding fixed)', () => {
  let matches = false;
  const listeners = new Set<() => void>();
  let subscribes = 0;
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return matches;
    },
    addEventListener: (_type: string, listener: () => void) => {
      subscribes += 1;
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: () => void) => {
      listeners.delete(listener);
    },
  }));
  const { result, rerender } = renderHook(() => useMediaQuery('(min-width: 768px)'));
  rerender();
  rerender();
  expect(subscribes).toBe(1);
  act(() => {
    matches = true;
    for (const listener of listeners) listener();
  });
  expect(result.current).toBe(true);
});
