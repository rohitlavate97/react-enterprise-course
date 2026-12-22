import { useSyncExternalStore } from 'react';

export type NotificationTone = 'success' | 'info' | 'error';

export interface Notification {
  id: number;
  tone: NotificationTone;
  title: string;
  message?: string;
}

interface NotifyOptions extends Omit<Notification, 'id'> {
  /** Auto-dismiss after this many ms; null keeps it until dismissed. Errors default to null. */
  durationMs?: number | null;
}

const MAX_VISIBLE = 4;
const DEFAULT_DURATION_MS = 6_000;

/**
 * A tiny external store: state outside React, read with useSyncExternalStore.
 * Any code can call notify(): components, mutation callbacks, the session
 * expiry handler. Snapshots are immutable arrays, replaced on every change,
 * so React can compare them with Object.is.
 */
let notifications: readonly Notification[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const timers = new Map<number, ReturnType<typeof setTimeout>>();

function setNotifications(next: readonly Notification[]): void {
  notifications = next;
  for (const listener of listeners) listener();
}

export function notify({ durationMs, ...notification }: NotifyOptions): number {
  const id = nextId++;
  const visible = [...notifications, { ...notification, id }];
  // Drop the oldest beyond the limit (and their timers).
  for (const dropped of visible.slice(0, Math.max(0, visible.length - MAX_VISIBLE))) {
    clearTimeout(timers.get(dropped.id));
    timers.delete(dropped.id);
  }
  setNotifications(visible.slice(-MAX_VISIBLE));

  const duration =
    durationMs === undefined
      ? notification.tone === 'error'
        ? null
        : DEFAULT_DURATION_MS
      : durationMs;
  // The timer lives in the store, not in an effect: Strict Mode's double
  // effects cannot duplicate it, and it runs even if the tray is not mounted.
  if (duration !== null) {
    timers.set(
      id,
      setTimeout(() => {
        dismiss(id);
      }, duration),
    );
  }
  return id;
}

export function dismiss(id: number): void {
  clearTimeout(timers.get(id));
  timers.delete(id);
  if (notifications.some((item) => item.id === id)) {
    setNotifications(notifications.filter((item) => item.id !== id));
  }
}

export function clearNotifications(): void {
  for (const timer of timers.values()) clearTimeout(timer);
  timers.clear();
  setNotifications([]);
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): readonly Notification[] {
  return notifications;
}

export function useNotifications(): readonly Notification[] {
  // Third argument: the snapshot for server rendering and hydration.
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
