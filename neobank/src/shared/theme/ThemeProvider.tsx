import { useEffect, useState, type ReactNode } from 'react';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import {
  THEME_STORAGE_KEY,
  isThemePreference,
  resolveTheme,
  type ThemePreference,
} from '@/shared/theme/theme';
import { ThemeContext } from '@/shared/theme/ThemeContext';

function readStoredPreference(storageKey: string | null): ThemePreference | null {
  if (storageKey === null) return null;
  try {
    const stored = window.localStorage.getItem(storageKey);
    return isThemePreference(stored) ? stored : null;
  } catch {
    return null; // storage blocked (privacy mode, policy): fall back to the default
  }
}

interface ThemeProviderProps {
  children: ReactNode;
  /** Used when nothing valid is stored. */
  defaultPreference?: ThemePreference;
  /** localStorage key, or null to disable persistence (Storybook, tests). */
  storageKey?: string | null;
}

/**
 * Owns the colour theme for everything below it. Components read it with
 * useTheme() instead of receiving it through props at every level.
 */
export function ThemeProvider({
  children,
  defaultPreference = 'system',
  storageKey = THEME_STORAGE_KEY,
}: ThemeProviderProps) {
  const [preference, setPreference] = useState<ThemePreference>(
    () => readStoredPreference(storageKey) ?? defaultPreference,
  );
  const systemPrefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const resolvedTheme = resolveTheme(preference, systemPrefersDark); // derived, not stored

  // Synchronise two external systems: the <html> class and storage.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  }, [resolvedTheme]);

  useEffect(() => {
    if (storageKey === null) return;
    try {
      window.localStorage.setItem(storageKey, preference);
    } catch {
      // Not saving a preference is not worth breaking the app for.
    }
  }, [preference, storageKey]);

  return (
    <ThemeContext value={{ preference, resolvedTheme, setPreference }}>{children}</ThemeContext>
  );
}
