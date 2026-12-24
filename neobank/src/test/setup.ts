import './eventSourcePolyfill';
import '@testing-library/jest-dom/vitest';
import './dialogPolyfill';
import './popoverPolyfill';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetDb } from '@/mocks/data';
import { resetLive } from '@/mocks/live';
import { resetNotifications } from '@/shared/notifications/notificationStore';
import { server } from '@/mocks/node';

// jsdom has no ResizeObserver; Recharts' responsive charts need one. A no-op
// is enough: tests check the accessible table, not the drawn bars.
if (!('ResizeObserver' in globalThis)) {
  const noop = () => undefined;
  globalThis.ResizeObserver = class {
    observe = noop;
    unobserve = noop;
    disconnect = noop;
  };
}

// Pages, the transfer dialog and other languages are lazy chunks (Phase 16).
// The first test to load one waits for Vite to transform it, through the
// React Compiler, which can take well over the default 1 s on a cold cache or
// a busy CI machine. findBy*/waitFor wait up to 5 s; passing tests are not
// slower, because they stop waiting as soon as the condition holds.
configure({ asyncUtilTimeout: 5000 });

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterAll(() => {
  server.close();
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
  resetDb();
  resetLive();
  resetNotifications();
  document.documentElement.className = '';
  document.documentElement.lang = '';
});
