import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // 'server-only' throws when imported outside a React Server environment.
      // Tests run server modules directly in Node, so it becomes a no-op.
      'server-only': fileURLToPath(new URL('./src/test/empty.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/app/**/{layout,page,not-found,error}.tsx',
      ],
      reporter: ['text-summary', 'html', 'json-summary'],
      // Floors, not goals: they stop a pull request that deletes tests or adds
      // untested logic, set a little below today's numbers.
      thresholds: { lines: 84, functions: 76, branches: 79, statements: 82 },
    },
  },
});
