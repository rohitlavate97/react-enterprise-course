import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Account } from '@/domain/account';
import { accountKeys } from '@/features/accounts/queries';
import { applyLiveEvent } from '@/realtime/applyLiveEvent';
import { openEventStream, type ConnectionStatus } from '@/realtime/eventStream';
import { LIVE_EVENT_TYPES, parseLiveEvent, type LiveEvent } from '@/realtime/liveEvents';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { notify } from '@/shared/notifications/notificationStore';

const SEEN_LIMIT = 200;

/**
 * Connects once for the whole app (mounted in AppShell): validates each
 * event, ignores repeats (a replay after reconnecting can resend events),
 * updates the cache, and turns events worth telling the customer about into
 * notifications.
 */
export function useLiveUpdates(url = '/api/v1/stream/events'): ConnectionStatus {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const format = useFormatters();
  const [status, setStatus] = useState<ConnectionStatus>('connecting');

  // The latest translator and formatters, read inside the long-lived handler
  // without reconnecting when the language changes.
  const latest = useRef({ t, format });
  useEffect(() => {
    latest.current = { t, format };
  }, [t, format]);

  useEffect(() => {
    const seen: string[] = [];
    function describe(event: LiveEvent) {
      const { t: translate, format: fmt } = latest.current;
      if (event.kind === 'transactionCreated' && event.transaction.direction === 'credit') {
        return {
          title: translate('live.credit', { amount: fmt.money(event.transaction.amount) }),
          body: event.transaction.description,
          tone: 'success' as const,
          href: `/accounts/${event.transaction.accountId}`,
        };
      }
      if (event.kind === 'transferUpdated' && event.status !== 'pending') {
        const accounts = queryClient.getQueryData<Account[]>(accountKeys.list());
        const account = accounts?.find((a) => a.id === event.accountId);
        return {
          title: translate(
            event.status === 'completed' ? 'live.transferDone' : 'live.transferFailed',
          ),
          body: account?.name ?? '',
          tone: event.status === 'completed' ? ('success' as const) : ('error' as const),
          href: `/accounts/${event.accountId}`,
        };
      }
      return null;
    }
    return openEventStream({
      url,
      events: LIVE_EVENT_TYPES,
      onStatus: setStatus,
      onMessage: ({ id, data }) => {
        if (id && seen.includes(id)) return; // already applied
        if (id) {
          seen.push(id);
          if (seen.length > SEEN_LIMIT) seen.shift();
        }
        const event = parseLiveEvent(data);
        if (!event) return;
        applyLiveEvent(queryClient, event);
        const notification = describe(event);
        if (notification) notify(notification);
      },
    });
  }, [queryClient, url]);

  return status;
}
