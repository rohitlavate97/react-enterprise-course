import type { MonthKey } from '@/domain/insights';
import { BANK_TIME_ZONE } from '@/shared/format/formatters';

/** The last six complete months, in the bank's time zone. */
export function recentMonths(now = new Date(), count = 6): MonthKey[] {
  const [year = 1970, month = 1] = new Intl.DateTimeFormat('en-CA', {
    timeZone: BANK_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
  })
    .format(now)
    .split('-')
    .map(Number);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 2 - i, 1));
    return d.toISOString().slice(0, 7) as MonthKey;
  });
}
