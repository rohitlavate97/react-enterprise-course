import './eventSourcePolyfill';
import '@testing-library/jest-dom/vitest';
import './dialogPolyfill';
import './popoverPolyfill';
import { cleanup } from '@testing-library/react';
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
