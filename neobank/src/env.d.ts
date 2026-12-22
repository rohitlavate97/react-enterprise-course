interface ImportMetaEnv {
  readonly VITE_API_MOCKING?: 'true' | 'false';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
