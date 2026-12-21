import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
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
    port: 5173,
    strictPort: true, // fail loudly instead of silently moving to 5174
  },

  build: {
    // Source maps are generated but not referenced from the bundle.
    // In Phase 19 they are uploaded to Sentry and kept off the public server.
    sourcemap: 'hidden',
  },
});
