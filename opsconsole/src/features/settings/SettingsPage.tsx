import { useState } from 'react';
import { useBlocker } from 'react-router';
import { usePreferences, type Density } from '@/shared/preferences/preferencesStore';
import { Button } from '@/shared/components/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';

/**
 * Loaded lazily (see routes.tsx): its code is only downloaded when an
 * administrator opens Settings.
 */
export function SettingsPage() {
  const [saved, setSaved] = useState('Acme Logistics');
  const [draft, setDraft] = useState(saved);
  const [notice, setNotice] = useState('');
  const isDirty = draft !== saved;

  // Blocks in-app navigation (links, back button) while there are unsaved
  // changes; the browser's own unload warning covers closing the tab.
  const blocker = useBlocker(isDirty);

  // Preferences apply at once and need no Save: they are this browser's, not the organisation's.
  const density = usePreferences((state) => state.density);
  const setDensity = usePreferences((state) => state.setDensity);

  return (
    <div className="max-w-xl space-y-4">
      <title>Settings · OpsConsole</title>
      <h1 className="text-2xl font-semibold">Settings</h1>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(draft.trim());
          setDraft(draft.trim());
          setNotice('Settings saved.');
        }}
      >
        <label htmlFor="organisation" className="block text-sm font-medium">
          Organisation name
        </label>
        <input
          id="organisation"
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setNotice('');
          }}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
        />
        <Button type="submit" disabled={!isDirty}>
          Save
        </Button>
      </form>
      <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
        {notice}
      </p>
      <fieldset className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <legend className="text-sm font-medium">Table density</legend>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Saved in this browser and applied in all its tabs.
        </p>
        {(
          [
            ['comfortable', 'Comfortable'],
            ['compact', 'Compact'],
          ] as const satisfies readonly (readonly [Density, string])[]
        ).map(([value, label]) => (
          <label key={value} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="density"
              value={value}
              checked={density === value}
              onChange={() => {
                setDensity(value);
              }}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Leave without saving?"
        description="Your changes to the organisation settings will be lost."
        confirmLabel="Leave page"
        tone="danger"
        onConfirm={() => {
          blocker.proceed?.();
        }}
        onCancel={() => {
          blocker.reset?.();
        }}
      />
    </div>
  );
}
