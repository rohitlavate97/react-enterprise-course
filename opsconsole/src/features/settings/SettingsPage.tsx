import { useState } from 'react';
import { useBlocker } from 'react-router';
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
