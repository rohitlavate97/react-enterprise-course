import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Unmount everything rendered by the previous test, so tests cannot affect each other.
afterEach(() => {
  cleanup();
});
