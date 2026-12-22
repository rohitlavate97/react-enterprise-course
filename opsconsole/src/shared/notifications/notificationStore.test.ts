import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dismiss, getSnapshot, notify, subscribe } from '@/shared/notifications/notificationStore';

describe('notification store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('adds notifications and tells subscribers', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);
    notify({ tone: 'success', title: 'Saved.' });
    expect(getSnapshot().map((item) => item.title)).toEqual(['Saved.']);
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });

  it('auto-dismisses success after 6 s but keeps errors', () => {
    notify({ tone: 'success', title: 'Saved.' });
    notify({ tone: 'error', title: 'Export failed.' });
    vi.advanceTimersByTime(6_000);
    expect(getSnapshot().map((item) => item.title)).toEqual(['Export failed.']);
  });

  it('keeps at most four, dropping the oldest', () => {
    for (let index = 1; index <= 6; index += 1)
      notify({ tone: 'info', title: `N${String(index)}` });
    expect(getSnapshot().map((item) => item.title)).toEqual(['N3', 'N4', 'N5', 'N6']);
  });

  it('returns the same snapshot until something changes', () => {
    notify({ tone: 'info', title: 'A' });
    const first = getSnapshot();
    expect(getSnapshot()).toBe(first); // otherwise useSyncExternalStore re-renders forever
    dismiss(first[0]?.id ?? -1);
    expect(getSnapshot()).not.toBe(first);
  });
});
