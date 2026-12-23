import { useTranslation } from 'react-i18next';
import type { ConnectionStatus } from '@/realtime/eventStream';
import { cn } from '@/shared/ui/cn';

const DOT = {
  connecting: 'bg-warning',
  live: 'bg-positive',
  reconnecting: 'bg-warning animate-pulse motion-reduce:animate-none',
  offline: 'bg-negative',
} as const satisfies Record<ConnectionStatus, string>;

/** A dot and a word: the connection state is never shown by colour alone. */
export function LiveStatus({ status }: { status: ConnectionStatus }) {
  const { t } = useTranslation();
  return (
    <p
      role="status"
      aria-label={t('live.statusLabel', { status: t(`live.status.${status}`) })}
      className="flex items-center gap-1.5 text-xs font-medium text-fg-muted"
    >
      <span aria-hidden="true" className={cn('size-2 rounded-full', DOT[status])} />
      <span aria-hidden="true">{t(`live.status.${status}`)}</span>
    </p>
  );
}
