import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  useNotificationStore,
  type AppNotification,
} from '@/shared/notifications/notificationStore';
import { cn } from '@/shared/ui/cn';
import { CloseIcon } from '@/shared/ui/icons';

const AUTO_DISMISS_MS = 6000;
const MAX_VISIBLE = 3;

const TONE = {
  info: 'border-l-accent',
  success: 'border-l-positive',
  error: 'border-l-negative',
} as const;

/**
 * Toasts in two live regions that exist from the start (content added to a
 * region created at the same moment is often not announced):
 * - polite, for confirmations: read when the screen reader is idle;
 * - assertive, for errors: read at once.
 * Success toasts disappear after 6 s, but not while hovered or focused
 * (WCAG 2.2.1, timing adjustable); errors stay until dismissed.
 */
export function Toaster() {
  const { items, toasts } = useNotificationStore();
  const visible = toasts
    .slice(-MAX_VISIBLE)
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is AppNotification => item !== undefined);
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-40 flex w-[min(24rem,calc(100%-2rem))] flex-col gap-2">
      <div aria-live="polite" className="flex flex-col gap-2">
        {visible
          .filter((n) => n.tone !== 'error')
          .map((n) => (
            <Toast key={n.id} notification={n} autoDismiss />
          ))}
      </div>
      <div role="alert" className="flex flex-col gap-2">
        {visible
          .filter((n) => n.tone === 'error')
          .map((n) => (
            <Toast key={n.id} notification={n} autoDismiss={false} />
          ))}
      </div>
    </div>
  );
}

function Toast({
  notification,
  autoDismiss,
}: {
  notification: AppNotification;
  autoDismiss: boolean;
}) {
  const { t } = useTranslation();
  const dismiss = useNotificationStore((state) => state.dismissToast);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    if (!autoDismiss || paused) return;
    const timer = setTimeout(() => {
      dismiss(notification.id);
    }, AUTO_DISMISS_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [autoDismiss, paused, dismiss, notification.id]);

  return (
    <div
      onMouseEnter={() => {
        setHovered(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
      }}
      onFocus={() => {
        setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className={cn(
        'pointer-events-auto flex items-start gap-3 rounded-lg border border-l-4 border-line bg-surface p-3 text-sm text-fg shadow-card',
        TONE[notification.tone],
      )}
    >
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="font-semibold">{notification.title}</p>
        {notification.body &&
          (notification.href ? (
            <Link to={notification.href} className="text-fg-muted underline">
              {notification.body}
            </Link>
          ) : (
            <p className="text-fg-muted">{notification.body}</p>
          ))}
      </div>
      <button
        type="button"
        aria-label={t('notifications.dismiss', { title: notification.title })}
        onClick={() => {
          dismiss(notification.id);
        }}
        className="-m-1 inline-flex size-8 items-center justify-center rounded-md text-fg-muted hover:bg-surface-muted"
      >
        <CloseIcon className="size-4" />
      </button>
    </div>
  );
}
