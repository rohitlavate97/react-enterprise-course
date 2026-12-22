import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  dismiss,
  useNotifications,
  type Notification,
} from '@/shared/notifications/notificationStore';

const TONE_STYLES: Record<Notification['tone'], string> = {
  success: 'border-emerald-300 dark:border-emerald-800',
  info: 'border-slate-300 dark:border-slate-700',
  error: 'border-red-300 dark:border-red-800',
};

/**
 * Notifications rendered through a portal into <body>: outside the page's
 * layout, overflow and stacking contexts, but still inside React's tree
 * (context works, events bubble to React ancestors).
 *
 * A portal is not enough on its own: a modal <dialog> lives in the browser's
 * TOP LAYER, above every z-index, and makes the rest of the page inert. So the
 * tray is also a manual popover, which joins the top layer, and it is raised
 * again whenever a notification arrives, landing above any open dialog.
 *
 * The live region is always rendered, even when empty: screen readers only
 * announce changes to a region they already know about.
 */
export function NotificationTray() {
  const notifications = useNotifications();
  const trayRef = useRef<HTMLElement>(null);
  const newestId = notifications.at(-1)?.id;

  // Synchronising with the DOM's top layer: an effect. (jsdom has no popover API.)
  useEffect(() => {
    const tray = trayRef.current;
    if (!tray || typeof tray.showPopover !== 'function') return;
    if (tray.matches(':popover-open')) tray.hidePopover(); // re-entering puts it on top
    tray.showPopover();
  }, [newestId]);

  return createPortal(
    <section
      ref={trayRef}
      popover="manual"
      aria-label="Notifications"
      // Undo the popover defaults (centred, bordered, padded box); keep it in the corner.
      className="pointer-events-none fixed inset-auto right-4 bottom-4 m-0 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2 overflow-visible border-0 bg-transparent p-0"
    >
      <ol aria-live="polite" className="flex flex-col gap-2">
        {notifications.map((notification) => (
          <li
            key={notification.id}
            // Errors interrupt; everything else waits for a pause.
            role={notification.tone === 'error' ? 'alert' : undefined}
            className={`pointer-events-auto flex items-start gap-3 rounded-lg border bg-white p-3 text-sm shadow-lg dark:bg-slate-900 ${TONE_STYLES[notification.tone]}`}
          >
            <div className="flex-1">
              <p className="font-medium">{notification.title}</p>
              {notification.message !== undefined && (
                <p className="text-slate-600 dark:text-slate-400">{notification.message}</p>
              )}
            </div>
            <button
              type="button"
              aria-label={`Dismiss: ${notification.title}`}
              className="rounded px-1 text-slate-500 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none dark:hover:text-slate-100"
              onClick={() => {
                dismiss(notification.id);
              }}
            >
              ×
            </button>
          </li>
        ))}
      </ol>
    </section>,
    document.body,
  );
}
