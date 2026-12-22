import { memo, useMemo } from 'react';
import { filterAuditEvents, highlightParts, type AuditKind } from '@/features/audit/auditSearch';
import type { AuditEvent } from '@/features/users/user';
import { usePreferences } from '@/shared/preferences/preferencesStore';
import { DataTable } from '@/shared/ui/DataTable';
import { formatDateTime } from '@/shared/utils/format';

/** Rendering is the expensive part; Phase 16 replaces this cap with virtualisation. */
export const MAX_ROWS = 200;

function Highlight({ text, query }: { text: string; query: string }) {
  return highlightParts(text, query).map((part, index) =>
    part.match ? (
      <mark key={index} className="rounded-sm bg-amber-200 px-0.5 dark:bg-amber-500/40">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}

interface AuditResultsProps {
  events: readonly AuditEvent[];
  query: string;
  kind: AuditKind;
}

/**
 * memo is what makes useDeferredValue pay off: while the deferred query has
 * not changed, React skips this component entirely on urgent renders (each
 * keystroke), so typing stays fast. Phase 16's React Compiler adds this
 * automatically; until then it is written by hand.
 */
export const AuditResults = memo(function AuditResults({ events, query, kind }: AuditResultsProps) {
  const matches = useMemo(() => filterAuditEvents(events, query, kind), [events, query, kind]);
  const shown = matches.slice(0, MAX_ROWS);
  const density = usePreferences((state) => state.density);

  return (
    <>
      <p role="status" className="text-sm text-slate-600 dark:text-slate-400">
        {matches.length > MAX_ROWS
          ? `Showing the newest ${String(MAX_ROWS)} of ${matches.length.toLocaleString('en-IN')} matching events.`
          : `${String(matches.length)} matching ${matches.length === 1 ? 'event' : 'events'}.`}
      </p>
      <DataTable<AuditEvent>
        caption="Audit log"
        rows={shown}
        getRowId={(event) => event.id}
        empty="No events match your search."
        density={density}
        columns={[
          { id: 'at', header: 'When', cell: (event) => formatDateTime(event.at) },
          {
            id: 'actor',
            header: 'Who',
            cell: (event) => <Highlight text={event.actor} query={query} />,
          },
          {
            id: 'action',
            header: 'What',
            cell: (event) => <Highlight text={event.action} query={query} />,
          },
        ]}
      />
    </>
  );
});
