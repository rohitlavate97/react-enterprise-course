import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TransactionQuery } from '@/api/accounts';
import type { Account } from '@/domain/account';
import { EXPORT_LIMIT } from '@/features/transactions/export/fetchAll';
import { runExport, type ExportFormat } from '@/features/transactions/export/runExport';
import { notify } from '@/shared/notifications/notificationStore';
import { DownloadIcon } from '@/shared/ui/icons';

export function ExportMenu({ account, query }: { account: Account; query: TransactionQuery }) {
  const { t } = useTranslation();
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  function run(format: ExportFormat) {
    document.getElementById(id)?.hidePopover();
    setBusy(true);
    setStatus(t('export.preparing'));
    runExport(account, query, format).then(
      ({ fileName, count, truncated }) => {
        setBusy(false);
        setStatus('');
        notify({
          title: t('export.done'),
          body: truncated
            ? t('export.truncated', { count: EXPORT_LIMIT })
            : t('export.doneBody', { file: fileName, count }),
          tone: truncated ? 'info' : 'success',
        });
      },
      (error: unknown) => {
        setBusy(false);
        setStatus('');
        notify({
          title: t('export.failed', { message: error instanceof Error ? error.message : '' }),
          tone: 'error',
        });
      },
    );
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-disabled={busy || undefined}
        className="inline-flex min-h-8 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm text-fg hover:bg-surface-muted aria-disabled:opacity-60"
      >
        <DownloadIcon className="size-4" />
        {t('export.label')}
      </button>
      <div
        id={id}
        popover="auto"
        // No display utility (flex, grid…) on the popover itself: it would
        // override the browser's [popover]:not(:popover-open) { display: none }
        // and leave the menu permanently open (a Phase 15 finding).
        className="m-0 min-w-44 rounded-lg border border-line bg-surface p-1 text-fg shadow-card [position-area:top_span-left] [position-try-fallbacks:flip-block]"
      >
        <div className="flex flex-col">
          {(['csv', 'xlsx'] as const).map((format) => (
            <button
              key={format}
              type="button"
              disabled={busy}
              onClick={() => {
                run(format);
              }}
              className="rounded-md px-3 py-2 text-left text-sm hover:bg-surface-muted"
            >
              {t(format === 'csv' ? 'export.csv' : 'export.xlsx')}
            </button>
          ))}
        </div>
      </div>
      <span role="status" className="text-sm text-fg-muted">
        {status}
      </span>
    </>
  );
}
