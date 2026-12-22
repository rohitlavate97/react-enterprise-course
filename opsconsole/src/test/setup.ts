import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { resetSessionForTesting } from '@/features/auth/session';
import { resetAuth } from '@/mocks/auth';
import { resetData } from '@/mocks/data';
import { server } from '@/mocks/node';
import { clearNotifications } from '@/shared/notifications/notificationStore';
import { usePreferences } from '@/shared/preferences/preferencesStore';
import './dialogPolyfill';
import './popoverPolyfill';
import * as a11yAddonAnnotations from '@storybook/addon-a11y/preview';
import { setProjectAnnotations } from '@storybook/react-vite';
import * as previewAnnotations from '../../.storybook/preview';

// Portable stories (src/test/stories.test.tsx) use the same decorators,
// parameters and a11y checks as Storybook itself.
setProjectAnnotations([a11yAddonAnnotations, previewAnnotations]);

// jsdom does not implement scrolling; React Router's <ScrollRestoration> calls it.
window.scrollTo = () => undefined;

// The mock API (MSW) answers every /api/v1 request in tests. A request with no
// handler fails the test instead of silently hitting the network.
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterAll(() => {
  server.close();
});

afterEach(() => {
  // Unmount everything rendered by the previous test, so tests cannot affect each other.
  cleanup();
  // Fresh API state for the next test: handlers, data, server sessions, client session.
  server.resetHandlers();
  resetData();
  resetAuth();
  resetSessionForTesting();
  clearNotifications();
  document.cookie = 'XSRF-TOKEN=; Max-Age=0; Path=/';
  // jsdom keeps localStorage between tests in the same file; persisted
  // preferences (Phase 06) must not leak from one test into the next.
  window.localStorage.clear();
  // Zustand stores are module singletons: back to their initial state.
  usePreferences.setState(usePreferences.getInitialState(), true);
});
