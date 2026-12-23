import { useInfiniteQuery } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { listAuditEvents, type AuditAction, type AuditEvent } from '@/api/files';
import { bankDate } from '@/features/transactions/export/csv';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { PageHeading } from '@/shared/ui/PageHeading';
import { Skeleton } from '@/shared/ui/Skeleton';

/** Contract action → message key. Audit events are display-only, so the DTO is used as is. */
const ACTION_KEYS = {
  SIGNED_IN: 'signedIn',
  TRANSFER_CREATED: 'transferCreated',
  DOCUMENT_UPLOADED: 'documentUploaded',
  STATEMENT_DOWNLOADED: 'statementDownloaded',
  SETTINGS_CHANGED: 'settingsChanged',
} as const satisfies Record<AuditAction, string>;
const ACTIONS = Object.keys(ACTION_KEYS) as AuditAction[];

/** Events grouped by the bank's calendar day, keeping order. */
function byDay(events: readonly AuditEvent[]): [string, AuditEvent[]][] {
  const groups = new Map<string, AuditEvent[]>();
  for (const event of events) {
    const day = bankDate(event.occurredAt);
    groups.set(day, [...(groups.get(day) ?? []), event]);
  }
  return [...groups];
}

/**
 * The customer's security log. Cursor pagination with "Show older activity"
 * instead of numbered pages: new events arrive at the top all the time, and a
 * cursor ("older than event X") is stable when they do, while "page 2" would
 * shift and show duplicates.
 */
export function ActivityPage() {
  const { t } = useTranslation();
  const format = useFormatters();
  const filterId = useId();
  const [action, setAction] = useState<AuditAction | undefined>(undefined);
  const query = useInfiniteQuery({
    queryKey: ['audit', action ?? 'all'],
    queryFn: ({ pageParam, signal }) => listAuditEvents({ cursor: pageParam, action }, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor,
  });
  const events = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageHeading title={t('activity.title')} />
      <p className="text-fg-muted">{t('activity.intro')}</p>
      <div className="flex flex-col gap-1">
        <label htmlFor={filterId} className="text-xs font-medium text-fg-muted">
          {t('activity.filter')}
        </label>
        <select
          id={filterId}
          value={action ?? ''}
          onChange={(event) => {
            const value = ACTIONS.find((a) => a === event.target.value);
            setAction(value);
          }}
          className="min-h-9 w-fit rounded-lg border border-line-strong bg-surface px-2 text-sm text-fg"
        >
          <option value="">{t('activity.all')}</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>
              {t(`activity.action.${ACTION_KEYS[a]}`)}
            </option>
          ))}
        </select>
      </div>

      {query.isPending && <Skeleton className="h-64 w-full" />}
      {query.isError && (
        <p role="alert" className="text-negative">
          {query.error.message}
        </p>
      )}
      {query.isSuccess &&
        byDay(events).map(([day, items]) => (
          <section key={day} aria-labelledby={`day-${day}`} className="flex flex-col gap-2">
            <h2 id={`day-${day}`} className="text-sm font-semibold text-fg-muted">
              {format.date(day)}
            </h2>
            <Card>
              <ol className="divide-y divide-line">
                {items.map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-col gap-0.5 p-4 text-sm sm:flex-row sm:gap-4"
                  >
                    <time dateTime={event.occurredAt} className="w-16 shrink-0 text-fg-muted">
                      {new Intl.DateTimeFormat(format.locale, {
                        timeStyle: 'short',
                        timeZone: 'Asia/Kolkata',
                      }).format(new Date(event.occurredAt))}
                    </time>
                    <div className="flex flex-col gap-0.5">
                      <p className="font-medium">{event.summary}</p>
                      <p className="text-xs text-fg-muted">
                        {t('activity.meta', {
                          device: event.device,
                          location: event.location ?? '—',
                          ip: event.ipAddress,
                        })}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </section>
        ))}

      {query.isSuccess && (
        <div className="flex flex-col items-start gap-2">
          <p role="status" className="text-sm text-fg-muted">
            {t('activity.count', { count: events.length })}
            {!query.hasNextPage && ` · ${t('activity.end')}`}
          </p>
          {query.hasNextPage && (
            <Button
              variant="secondary"
              isPending={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              {t('activity.loadMore')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
