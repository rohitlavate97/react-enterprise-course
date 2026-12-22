/// <reference types="vite/client" />

// Injected by `define` in vite.config.ts
declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** "true" to answer /api/v1 with the MSW mock API in the browser. */
  readonly VITE_API_MOCKING?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
