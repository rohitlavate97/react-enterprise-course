import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

const isNumber = (value: unknown): value is number => typeof value === 'number';

describe('useLocalStorage', () => {
  it('uses the fallback when nothing is stored, and persists changes', () => {
    const { result } = renderHook(() => useLocalStorage('test:count', 0, isNumber));
    expect(result.current[0]).toBe(0);

    act(() => {
      result.current[1]((previous) => previous + 5);
    });

    expect(result.current[0]).toBe(5);
    expect(window.localStorage.getItem('test:count')).toBe('5');
  });

  it('restores a valid stored value', () => {
    window.localStorage.setItem('test:count', '42');
    const { result } = renderHook(() => useLocalStorage('test:count', 0, isNumber));
    expect(result.current[0]).toBe(42);
  });

  it('falls back when the stored value is corrupt or the wrong shape', () => {
    window.localStorage.setItem('test:count', '{not json');
    expect(renderHook(() => useLocalStorage('test:count', 0, isNumber)).result.current[0]).toBe(0);

    window.localStorage.setItem('test:count', '"forty-two"');
    expect(renderHook(() => useLocalStorage('test:count', 0, isNumber)).result.current[0]).toBe(0);
  });

  it('follows changes made in another tab', () => {
    const { result } = renderHook(() => useLocalStorage('test:count', 0, isNumber));

    act(() => {
      window.localStorage.setItem('test:count', '7');
      window.dispatchEvent(new StorageEvent('storage', { key: 'test:count' }));
    });

    expect(result.current[0]).toBe(7);
  });
});
