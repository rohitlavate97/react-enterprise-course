import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/**
 * A client-side navigation does not load a new page, so screen readers say
 * nothing and focus stays on the link that was clicked. After each navigation
 * (not the first render, and not a query-string change such as the table's
 * filters) this moves focus to the new page's <h1>, which reads its name.
 */
export function RouteFocus() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    // The new page may still be rendering its heading; wait one frame.
    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>('main h1');
      (heading ?? document.getElementById('main'))?.focus();
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [pathname]);
  return null;
}
