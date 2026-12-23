import { createContext, use } from 'react';
import type { ResolvedTheme, ThemePreference } from '@/shared/theme/theme';

export interface ThemeContextValue {
  /** What the user chose. */
  preference: ThemePreference;
  /** What is shown: "system" resolved against the OS setting. */
  resolvedTheme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const value = use(ThemeContext);
  if (value === null) throw new Error('useTheme must be used inside <ThemeProvider>.');
  return value;
}
