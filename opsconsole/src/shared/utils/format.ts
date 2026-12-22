const DATE_TIME = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Kolkata',
});

/** "21 Dec, 14:42" in India time (fixed, so output is the same on every machine). */
export function formatDateTime(iso: string): string {
  return DATE_TIME.format(new Date(iso));
}
