import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { z } from 'zod';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

const density = z.enum(['comfortable', 'compact']);

it('validates what it reads and writes JSON', () => {
  localStorage.setItem('density', JSON.stringify('huge')); // edited by hand, or an old version
  const { result } = renderHook(() => useLocalStorage('density', density, 'comfortable'));
  expect(result.current[0]).toBe('comfortable');

  act(() => {
    result.current[1]('compact');
  });
  expect(result.current[0]).toBe('compact');
  expect(localStorage.getItem('density')).toBe('"compact"');
});

it('survives corrupt JSON', () => {
  localStorage.setItem('density', '{not json');
  const { result } = renderHook(() => useLocalStorage('density', density, 'compact'));
  expect(result.current[0]).toBe('compact');
});
