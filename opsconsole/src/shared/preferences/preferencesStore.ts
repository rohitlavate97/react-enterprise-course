import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Density = 'comfortable' | 'compact';

interface PreferencesState {
  density: Density;
  setDensity: (density: Density) => void;
  reset: () => void;
}

export const PREFERENCES_KEY = 'opsconsole:preferences';

/**
 * Display preferences: global (any page may read them), owned by this
 * browser, not by the server. Zustand: a hook-shaped store with no provider;
 * components subscribe to the slice they select and re-render only when it
 * changes. persist() saves to localStorage and reads it back synchronously
 * when the store is created, so the first render already has the saved value.
 */
export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      density: 'comfortable',
      setDensity: (density) => {
        set({ density });
      },
      reset: () => {
        set({ density: 'comfortable' });
      },
    }),
    {
      name: PREFERENCES_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Persist data only: functions are recreated by the store itself.
      partialize: (state) => ({ density: state.density }),
    },
  ),
);

/**
 * Another tab changed the preferences: the browser fires `storage` in every
 * OTHER tab of this origin. Re-read them, so all tabs agree. Returns cleanup.
 */
export function syncPreferencesAcrossTabs(): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === PREFERENCES_KEY) void usePreferences.persist.rehydrate();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('storage', onStorage);
  };
}
