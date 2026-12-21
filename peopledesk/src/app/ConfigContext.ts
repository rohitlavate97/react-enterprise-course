import { createContext, use } from 'react';
import type { AppConfig } from '@/config/env';

/**
 * App configuration, available to any component without passing it through
 * every layer. `null` as the default lets useConfig detect a missing provider.
 * Phase 08 covers provider patterns in depth.
 */
export const ConfigContext = createContext<AppConfig | null>(null);

export function useConfig(): AppConfig {
  // `use(Context)` is the React 19 way to read context; useContext also works.
  const config = use(ConfigContext);
  if (config === null) {
    throw new Error('useConfig must be used inside <ConfigContext value={…}>.');
  }
  return config;
}
