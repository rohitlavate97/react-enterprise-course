import type { AuditEvent } from '@/features/users/user';

export type AuditKind = 'all' | 'people' | 'system';

export const AUDIT_KIND_LABELS: Record<AuditKind, string> = {
  all: 'All events',
  people: 'People',
  system: 'System',
};

/** Case-insensitive match on actor or action, narrowed by kind. */
export function filterAuditEvents(
  events: readonly AuditEvent[],
  query: string,
  kind: AuditKind,
): AuditEvent[] {
  const needle = query.trim().toLocaleLowerCase();
  return events.filter((event) => {
    if (kind === 'system' && event.actor !== 'System') return false;
    if (kind === 'people' && event.actor === 'System') return false;
    if (needle === '') return true;
    return (
      event.actor.toLocaleLowerCase().includes(needle) ||
      event.action.toLocaleLowerCase().includes(needle)
    );
  });
}

/** Splits text into parts, marking case-insensitive matches of `query`. */
export function highlightParts(text: string, query: string): { text: string; match: boolean }[] {
  const needle = query.trim().toLocaleLowerCase();
  if (needle === '') return [{ text, match: false }];
  const parts: { text: string; match: boolean }[] = [];
  const haystack = text.toLocaleLowerCase();
  let from = 0;
  for (let at = haystack.indexOf(needle); at !== -1; at = haystack.indexOf(needle, from)) {
    if (at > from) parts.push({ text: text.slice(from, at), match: false });
    parts.push({ text: text.slice(at, at + needle.length), match: true });
    from = at + needle.length;
  }
  if (from < text.length) parts.push({ text: text.slice(from), match: false });
  return parts;
}
