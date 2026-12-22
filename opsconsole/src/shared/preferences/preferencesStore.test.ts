import { act } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  PREFERENCES_KEY,
  syncPreferencesAcrossTabs,
  usePreferences,
} from '@/shared/preferences/preferencesStore';

describe('preferences store (Zustand + persist)', () => {
  it('saves only data, with a version, under one key', () => {
    usePreferences.getState().setDensity('compact');
    expect(JSON.parse(localStorage.getItem(PREFERENCES_KEY) ?? 'null')).toEqual({
      state: { density: 'compact' },
      version: 1,
    });
  });

  it('follows changes made in another tab', async () => {
    const stop = syncPreferencesAcrossTabs();
    // What another tab's persist() would have written:
    const value = JSON.stringify({ state: { density: 'compact' }, version: 1 });
    localStorage.setItem(PREFERENCES_KEY, value);
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: PREFERENCES_KEY, newValue: value }));
      await Promise.resolve();
    });
    expect(usePreferences.getState().density).toBe('compact');
    stop();
  });

  it('ignores storage events for other keys', async () => {
    const stop = syncPreferencesAcrossTabs();
    localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({ state: { density: 'compact' }, version: 1 }),
    );
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'something-else' }));
      await Promise.resolve();
    });
    expect(usePreferences.getState().density).toBe('comfortable');
    stop();
  });
});
