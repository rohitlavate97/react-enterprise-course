import { useSuspenseQuery } from '@tanstack/react-query';
import { useDeferredValue, useId, useState, useTransition } from 'react';
import { AUDIT_KIND_LABELS, type AuditKind } from '@/features/audit/auditSearch';
import { AuditResults } from '@/features/audit/AuditResults';
import { auditQuery } from '@/features/users/queries';

const KINDS = Object.keys(AUDIT_KIND_LABELS) as AuditKind[];

export function AuditPage() {
  const { data: events } = useSuspenseQuery(auditQuery());
  const searchId = useId();

  // Typing: the input's state stays urgent; the results follow a deferred copy.
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  // Choosing a kind: we own the update, so mark it as a transition.
  const [kind, setKind] = useState<AuditKind>('all');
  const [isSwitching, startTransition] = useTransition();

  const isStale = query !== deferredQuery || isSwitching;

  return (
    <div className="space-y-4">
      <title>Audit log · OpsConsole</title>
      <h1 className="text-2xl font-semibold">Audit log</h1>

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor={searchId} className="text-sm font-medium">
            Search the audit log
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder="Name or action"
            className="w-72 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <fieldset className="flex gap-1">
          <legend className="sr-only">Show</legend>
          {KINDS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => {
                startTransition(() => {
                  setKind(value);
                });
              }}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm aria-pressed:border-brand-600 aria-pressed:bg-brand-50 aria-pressed:text-brand-800 dark:border-slate-700 dark:aria-pressed:bg-brand-950 dark:aria-pressed:text-brand-200"
            >
              {AUDIT_KIND_LABELS[value]}
            </button>
          ))}
        </fieldset>
      </div>

      {/* The old results stay visible, dimmed, until the new ones are ready. */}
      <div
        aria-busy={isStale}
        className={`space-y-2 transition-opacity ${isStale ? 'opacity-60' : ''}`}
      >
        <AuditResults events={events} query={deferredQuery} kind={kind} />
      </div>
    </div>
  );
}
