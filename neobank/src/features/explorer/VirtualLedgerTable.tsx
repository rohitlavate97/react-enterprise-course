import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Transaction } from '@/domain/transaction';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { cn } from '@/shared/ui/cn';

const ROW_HEIGHT = 44;

/**
 * Renders only the rows in (and just around) the visible window: about 25
 * rows of 10,000. It stays a real <table>, so screen readers keep table
 * navigation. Two spacer rows give the scrollbar the full height, and
 * aria-rowcount/aria-rowindex tell assistive technology where each rendered
 * row sits in the whole set ("row 5,231 of 10,001").
 */
export function VirtualLedgerTable({
  rows,
  label,
  busy,
}: {
  rows: readonly Transaction[];
  label: string;
  busy: boolean;
}) {
  // TanStack Virtual's useVirtualizer returns a mutable object whose methods
  // change result without changing identity, so the React Compiler cannot
  // memoise this component safely (lint: react-hooks/incompatible-library).
  // Opt out explicitly; the component renders only ~25 rows anyway.
  'use no memo';
  const { t } = useTranslation();
  const format = useFormatters();
  const scrollRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line react-hooks/incompatible-library -- opted out above with 'use no memo'
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
    getItemKey: (index) => rows[index]?.id ?? index,
  });
  const items = virtualizer.getVirtualItems();
  const before = items[0]?.start ?? 0;
  const after = virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0);

  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label={label}
      tabIndex={0}
      className="h-[60vh] overflow-auto rounded-card border border-line bg-surface"
    >
      <table
        aria-rowcount={rows.length + 1}
        aria-busy={busy}
        className={cn('w-full table-fixed text-left text-sm', busy && 'opacity-60')}
      >
        <caption className="sr-only">{label}</caption>
        <thead className="sticky top-0 z-10 bg-surface-muted text-xs text-fg-muted">
          <tr aria-rowindex={1}>
            <th scope="col" className="w-32 px-4 py-2 font-medium">
              {t('tx.col.bookedAt')}
            </th>
            <th scope="col" className="px-4 py-2 font-medium">
              {t('tx.col.description')}
            </th>
            <th scope="col" className="w-36 px-4 py-2 font-medium">
              {t('tx.col.category')}
            </th>
            <th scope="col" className="w-40 px-4 py-2 text-right font-medium">
              {t('tx.col.amount')}
            </th>
          </tr>
        </thead>
        <tbody>
          {before > 0 && (
            <tr aria-hidden="true">
              <td colSpan={4} style={{ height: before, padding: 0 }} />
            </tr>
          )}
          {items.map((item) => {
            const tx = rows[item.index];
            if (!tx) return null;
            return (
              <tr
                key={item.key}
                aria-rowindex={item.index + 2}
                style={{ height: ROW_HEIGHT }}
                className="border-b border-line"
              >
                <td className="px-4">
                  <time dateTime={tx.bookedAt}>{format.date(tx.bookedAt)}</time>
                </td>
                <td className="truncate px-4">{tx.description}</td>
                <td className="px-4">{t(`category.${tx.category}`)}</td>
                <td
                  className={cn(
                    'amount px-4 text-right',
                    tx.direction === 'credit' ? 'text-positive' : 'text-fg',
                    tx.status === 'failed' && 'text-fg-muted line-through',
                  )}
                >
                  {format.signedMoney(tx.amount, tx.direction)}
                </td>
              </tr>
            );
          })}
          {after > 0 && (
            <tr aria-hidden="true">
              <td colSpan={4} style={{ height: after, padding: 0 }} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
