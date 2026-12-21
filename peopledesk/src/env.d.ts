// Types for the VITE_ variables in .env.* files.
// Vite exposes them on import.meta.env; this tells TypeScript which keys exist.
interface ImportMetaEnv {
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_ENV: string;
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Injected by `define` in vite.config.ts
declare const __APP_VERSION__: string;
