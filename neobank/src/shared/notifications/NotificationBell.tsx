import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { useNotificationStore } from '@/shared/notifications/notificationStore';
import { BellIcon } from '@/shared/ui/icons';

/**
 * The notification centre: the history behind the toasts, so nothing a toast
 * said is lost when it disappears. The unread count is part of the button's
 * accessible name, not only a visual badge.
 */
export function NotificationBell() {
  const { t } = useTranslation();
  const format = useFormatters();
  const id = useId();
  const items = useNotificationStore((state) => state.items);
  const markAllRead = useNotificationStore((state) => state.markAllRead);
  const unread = items.filter((item) => !item.read).length;

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={t('notifications.open', { count: unread })}
        className="relative inline-flex size-9 items-center justify-center rounded-lg text-fg-muted hover:bg-surface-muted hover:text-fg"
      >
        <BellIcon />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full bg-negative px-1 text-[0.6875rem] font-semibold text-white"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      <div
        id={id}
        popover="auto"
        className="m-0 w-80 rounded-lg border border-line bg-surface p-0 text-fg shadow-card [position-area:bottom_span-left] [position-try-fallbacks:flip-inline]"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold">{t('notifications.title')}</h2>
          {unread > 0 && (
            <button type="button" onClick={markAllRead} className="text-xs font-medium text-accent">
              {t('notifications.markAllRead')}
            </button>
          )}
        </div>
        {items.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-fg-muted">{t('notifications.empty')}</p>
        ) : (
          <ul className="max-h-96 divide-y divide-line overflow-y-auto">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3 px-4 py-3 text-sm">
                <span
                  className={
                    item.read
                      ? 'mt-1.5 size-2 shrink-0'
                      : 'mt-1.5 size-2 shrink-0 rounded-full bg-accent'
                  }
                >
                  {!item.read && <span className="sr-only">{t('notifications.unread')}</span>}
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="font-medium">{item.title}</p>
                  {item.body &&
                    (item.href ? (
                      <Link to={item.href} className="text-fg-muted underline">
                        {item.body}
                      </Link>
                    ) : (
                      <p className="text-fg-muted">{item.body}</p>
                    ))}
                  <time dateTime={item.createdAt} className="text-xs text-fg-muted">
                    {format.dateTime(item.createdAt)}
                  </time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
