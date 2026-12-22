import { useSyncExternalStore } from 'react';

/**
 * Subscribes to a CSS media query. useSyncExternalStore is React's tool for
 * reading an external, changing value during render without tearing
 * (Phase 11 covers it in depth). Returns `false` where matchMedia is missing
 * (jsdom, very old browsers) and during server rendering.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window.matchMedia !== 'function') return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => {
        list.removeEventListener('change', onChange);
      };
    },
    () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
    () => false,
  );
}
