import type { components } from '@/api/schema';

type LiveEventDto = components['schemas']['LiveEvent'];

interface Subscriber {
  send: (message: { id: string; event: LiveEventDto['type']; data: LiveEventDto }) => void;
}

/**
 * The mock server's event bus. Every published event gets an increasing id
 * and is kept in a short history, so a client that reconnects with
 * Last-Event-ID receives exactly what it missed, as a real server would
 * (usually backed by a database table or Redis stream, not memory).
 */
const subscribers = new Set<Subscriber>();
let history: { id: string; data: LiveEventDto }[] = [];
let sequence = 0;
const timers = new Set<ReturnType<typeof setTimeout>>();

export function publish(data: LiveEventDto): string {
  sequence += 1;
  const id = String(sequence);
  history = [...history.slice(-99), { id, data }];
  for (const subscriber of subscribers) subscriber.send({ id, event: data.type, data });
  return id;
}

export function subscribe(subscriber: Subscriber, lastEventId: string | null): () => void {
  if (lastEventId !== null) {
    for (const entry of history) {
      if (Number(entry.id) > Number(lastEventId)) {
        subscriber.send({ id: entry.id, event: entry.data.type, data: entry.data });
      }
    }
  }
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
  };
}

export function subscriberCount(): number {
  return subscribers.size;
}

/** Runs later, and is cancelled by resetLive() so nothing leaks between tests. */
export function later(ms: number, run: () => void): void {
  const timer = setTimeout(() => {
    timers.delete(timer);
    run();
  }, ms);
  timers.add(timer);
}

export function resetLive(): void {
  for (const timer of timers) clearTimeout(timer);
  timers.clear();
  subscribers.clear();
  history = [];
  sequence = 0;
}
