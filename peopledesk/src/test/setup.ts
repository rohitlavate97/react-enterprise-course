import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  // Unmount everything rendered by the previous test, so tests cannot affect each other.
  cleanup();
  // jsdom keeps localStorage between tests in the same file; persisted
  // preferences (Phase 06) must not leak from one test into the next.
  window.localStorage.clear();
});
