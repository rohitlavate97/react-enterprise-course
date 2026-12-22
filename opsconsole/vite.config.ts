import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
// vitest/config re-exports Vite's defineConfig and adds types for the `test` key.
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  resolve: {
    // Must match "paths" in tsconfig.app.json
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  // Compile-time constants. Replaced as literal text in the bundle.
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },

  server: {
    port: 5174, // PeopleDesk keeps 5173; both apps can run side by side
    strictPort: true, // fail loudly instead of silently moving to 5174
  },

  build: {
    // Source maps are generated but not referenced from the bundle.
    // In Phase 19 they are uploaded to Sentry and kept off the public server.
    sourcemap: 'hidden',
  },

  // Vitest reuses this file, so tests see the same plugins and aliases as the app.
  test: {
    environment: 'jsdom', // a simulated browser DOM in Node
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true, // undo vi.fn()/vi.spyOn() between tests
    // Portable stories: tell the a11y add-on this is a standalone Vitest run,
    // so axe violations FAIL the test instead of only being reported.
    env: { VITEST_STORYBOOK: 'false' },
    // The add-on reads that flag via import.meta.env, which Vitest only
    // replaces in code it transforms; dependencies are not transformed by default.
    server: { deps: { inline: [/@storybook\/addon-a11y/] } },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.stories.tsx', 'src/test/**', 'src/main.tsx'],
      reporter: ['text', 'html'],
    },
  },
});
