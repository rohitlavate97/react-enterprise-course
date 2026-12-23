import { useCallback, useSyncExternalStore } from 'react';

/**
 * Subscribes to a CSS media query with useSyncExternalStore. Returns `false`
 * where matchMedia is missing (jsdom, very old browsers) and during server
 * rendering. Phase 12 fix: `subscribe` is memoised per query; the Phase 08
 * version passed a new function every render, so React resubscribed each time
 * (Phase 11, exercise I2).
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => {
        list.removeEventListener('change', onChange);
      };
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
    () => false,
  );
}
