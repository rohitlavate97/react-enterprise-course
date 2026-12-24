import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  // React Compiler 1.0 (stable) through Babel: it memoises components and
  // hooks automatically, so manual memo/useMemo/useCallback are rarely needed.
  // It also runs in Vitest, so tests exercise the compiled code.
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5175, strictPort: true }, // PeopleDesk 5173, OpsConsole 5174
  build: { sourcemap: 'hidden' },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    // Above Testing Library's 5 s async timeout (src/test/setup.ts).
    testTimeout: 15_000,
  },
});
