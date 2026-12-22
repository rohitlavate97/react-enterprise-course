import { useEffect, useId, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  allNotificationsRead,
  fetchNotifications,
  notificationRead,
  selectNotifications,
  selectUnreadCount,
  type InboxItem,
} from '@/features/notifications/notificationsSlice';
import { BellIcon } from '@/shared/components/icons';
import { useClickOutside } from '@/shared/hooks/useClickOutside';
import { formatDateTime } from '@/shared/utils/format';

const TONE_DOT: Record<InboxItem['tone'], string> = {
  info: 'bg-sky-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
};

/** The notification centre: Redux state, rendered as a disclosure in the header. */
export function NotificationBell() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectNotifications);
  const unread = useAppSelector(selectUnreadCount);
  const status = useAppSelector((state) => state.notifications.status);
  const error = useAppSelector((state) => state.notifications.error);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Strict Mode runs this twice on mount; the thunk's `condition` makes the
  // second dispatch a no-op while the first request is in flight.
  useEffect(() => {
    void dispatch(fetchNotifications());
  }, [dispatch]);

  useClickOutside(
    containerRef,
    () => {
      setOpen(false);
    },
    open,
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread > 0 ? `Notifications, ${String(unread)} unread` : 'Notifications'}
        onClick={() => {
          setOpen((isOpen) => !isOpen);
        }}
        className="relative rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <BellIcon className="size-5" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 min-w-4 rounded-full bg-red-600 px-1 text-[10px] leading-4 font-semibold text-white"
          >
            {unread}
          </span>
        )}
      </button>

      {open && (
        <section
          id={panelId}
          aria-label="Notification inbox"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setOpen(false);
              buttonRef.current?.focus();
            }
          }}
          className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2 dark:border-slate-800">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {/* aria-disabled, not disabled: this button has focus when it is
                clicked, and disabling a focused button sends focus to <body>,
                where Escape no longer reaches the panel. */}
            <button
              type="button"
              aria-disabled={unread === 0}
              onClick={() => {
                if (unread > 0) dispatch(allNotificationsRead());
              }}
              className="text-xs text-brand-700 hover:underline aria-disabled:cursor-default aria-disabled:text-slate-400 aria-disabled:no-underline dark:text-brand-300"
            >
              Mark all as read
            </button>
          </div>
          {status === 'failed' && (
            <div role="alert" className="px-4 py-3 text-sm">
              {error}{' '}
              <button
                type="button"
                className="text-brand-700 underline dark:text-brand-300"
                onClick={() => void dispatch(fetchNotifications())}
              >
                Retry
              </button>
            </div>
          )}
          {status === 'loading' && items.length === 0 && (
            <p role="status" className="px-4 py-3 text-sm text-slate-500">
              Loading notifications…
            </p>
          )}
          {status !== 'loading' && status !== 'failed' && items.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-500">You have no notifications.</p>
          )}
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3 px-4 py-3 text-sm">
                <span
                  aria-hidden="true"
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read ? 'bg-transparent' : TONE_DOT[item.tone]}`}
                />
                <div className="min-w-0 flex-1">
                  <p className={item.read ? '' : 'font-medium'}>
                    {item.title}
                    {!item.read && <span className="sr-only"> (unread)</span>}
                  </p>
                  {item.body !== undefined && (
                    <p className="text-slate-600 dark:text-slate-400">{item.body}</p>
                  )}
                  <p className="text-xs text-slate-500">{formatDateTime(item.at)}</p>
                </div>
                {!item.read && (
                  <button
                    type="button"
                    aria-label={`Mark as read: ${item.title}`}
                    onClick={() => {
                      dispatch(notificationRead(item.id));
                    }}
                    className="self-start text-xs text-brand-700 hover:underline dark:text-brand-300"
                  >
                    Read
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
