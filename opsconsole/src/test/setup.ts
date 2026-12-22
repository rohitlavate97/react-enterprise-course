import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import './dialogPolyfill';
import * as a11yAddonAnnotations from '@storybook/addon-a11y/preview';
import { setProjectAnnotations } from '@storybook/react-vite';
import * as previewAnnotations from '../../.storybook/preview';

// Portable stories (src/test/stories.test.tsx) use the same decorators,
// parameters and a11y checks as Storybook itself.
setProjectAnnotations([a11yAddonAnnotations, previewAnnotations]);

// jsdom does not implement scrolling; React Router's <ScrollRestoration> calls it.
window.scrollTo = () => undefined;

afterEach(() => {
  // Unmount everything rendered by the previous test, so tests cannot affect each other.
  cleanup();
  // jsdom keeps localStorage between tests in the same file; persisted
  // preferences (Phase 06) must not leak from one test into the next.
  window.localStorage.clear();
});
