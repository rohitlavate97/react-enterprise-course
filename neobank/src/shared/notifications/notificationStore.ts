import { create } from 'zustand';

export type NotificationTone = 'info' | 'success' | 'error';

export interface AppNotification {
  id: string;
  title: string;
  body?: string;
  tone: NotificationTone;
  createdAt: string;
  read: boolean;
  /** In-app link, e.g. to the account the event is about. */
  href?: string;
}

interface NotificationState {
  items: AppNotification[];
  /** Ids currently shown as toasts, oldest first. */
  toasts: string[];
  notify: (
    notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>,
    options?: { toast?: boolean },
  ) => string;
  dismissToast: (id: string) => void;
  markAllRead: () => void;
}

const MAX_ITEMS = 50;

/**
 * Client state, written from OUTSIDE React (the event stream) as well as from
 * components: an external store fits, and Zustand is the smallest one the
 * course uses (OpsConsole, Phase 12). The notification centre's history lives
 * only in memory here; a production app loads it from the server so it
 * follows the customer across devices.
 */
export const useNotificationStore = create<NotificationState>()((set) => ({
  items: [],
  toasts: [],
  notify: (notification, { toast = true } = {}) => {
    const id = crypto.randomUUID();
    set((state) => ({
      items: [
        { ...notification, id, createdAt: new Date().toISOString(), read: false },
        ...state.items,
      ].slice(0, MAX_ITEMS),
      toasts: toast ? [...state.toasts, id] : state.toasts,
    }));
    return id;
  },
  dismissToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((toastId) => toastId !== id) }));
  },
  markAllRead: () => {
    set((state) => ({ items: state.items.map((item) => ({ ...item, read: true })) }));
  },
}));

export const notify: NotificationState['notify'] = (notification, options) =>
  useNotificationStore.getState().notify(notification, options);

export function resetNotifications(): void {
  useNotificationStore.setState({ items: [], toasts: [] });
}
