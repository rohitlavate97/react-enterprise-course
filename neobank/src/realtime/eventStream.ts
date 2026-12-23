import { backoffDelay } from '@/realtime/backoff';

export type ConnectionStatus = 'connecting' | 'live' | 'reconnecting' | 'offline';

export interface EventStreamOptions {
  url: string;
  /** Named events to listen for (the `event:` field). */
  events: readonly string[];
  onMessage: (message: { id: string; type: string; data: unknown }) => void;
  onStatus: (status: ConnectionStatus) => void;
  /** Replaceable for tests. */
  delay?: (attempt: number) => number;
}

/**
 * An EventSource with the parts it lacks:
 * - EventSource reconnects by itself after a dropped connection (sending
 *   Last-Event-ID), but GIVES UP for good on an HTTP error or a wrong
 *   content type. Then we reconnect ourselves, with backoff, and pass the
 *   last id as a query parameter, because a new EventSource cannot set headers.
 * - It keeps retrying while the device is offline; we pause instead and
 *   reconnect at once when the browser reports it is back online.
 * Returns a function that closes everything.
 */
export function openEventStream({
  url,
  events,
  onMessage,
  onStatus,
  delay = backoffDelay,
}: EventStreamOptions): () => void {
  let source: EventSource | null = null;
  let lastEventId: string | null = null;
  let attempt = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;

  const handleMessage = (event: Event) => {
    const message = event as MessageEvent<string>;
    if (message.lastEventId) lastEventId = message.lastEventId;
    let data: unknown;
    try {
      data = JSON.parse(message.data);
    } catch {
      return; // not JSON: ignore, as with any unknown event
    }
    onMessage({ id: message.lastEventId, type: message.type, data });
  };

  function connect() {
    if (closed) return;
    const target = new URL(url, window.location.origin);
    if (lastEventId !== null) target.searchParams.set('lastEventId', lastEventId);
    const next = new EventSource(target, { withCredentials: true });
    source = next;
    next.addEventListener('open', () => {
      attempt = 0;
      onStatus('live');
    });
    next.addEventListener('error', () => {
      if (closed) return;
      if (next.readyState === EventSource.CONNECTING) {
        onStatus('reconnecting'); // the browser is retrying on its own
        return;
      }
      // CLOSED: the browser gave up. Retry ourselves, later.
      next.close();
      scheduleReconnect();
    });
    for (const type of events) next.addEventListener(type, handleMessage);
  }

  function scheduleReconnect() {
    onStatus('reconnecting');
    clearTimeout(retryTimer);
    retryTimer = setTimeout(connect, delay(attempt));
    attempt += 1;
  }

  const goOffline = () => {
    clearTimeout(retryTimer);
    source?.close();
    onStatus('offline');
  };
  const goOnline = () => {
    attempt = 0;
    onStatus('connecting');
    connect();
  };
  window.addEventListener('offline', goOffline);
  window.addEventListener('online', goOnline);

  onStatus('connecting');
  connect();

  return () => {
    closed = true;
    clearTimeout(retryTimer);
    source?.close();
    window.removeEventListener('offline', goOffline);
    window.removeEventListener('online', goOnline);
  };
}
