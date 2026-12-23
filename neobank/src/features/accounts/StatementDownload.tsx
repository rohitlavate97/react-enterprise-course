import { useMutation } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { downloadStatement } from '@/api/files';
import type { AccountId } from '@/domain/account';
import { recentMonths } from '@/features/accounts/recentMonths';
import { saveBlob } from '@/shared/files/download';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { notify } from '@/shared/notifications/notificationStore';
import { Button } from '@/shared/ui/Button';
import { DownloadIcon } from '@/shared/ui/icons';

/**
 * The statement is generated on the SERVER: it is an official document, the
 * same for every customer and device, auditable (the download is logged),
 * and it can be signed. The browser only saves the bytes.
 */
export function StatementDownload({ accountId }: { accountId: AccountId }) {
  const { t } = useTranslation();
  const format = useFormatters();
  const id = useId();
  const months = recentMonths();
  const [month, setMonth] = useState<string>(months[0] ?? '');
  const download = useMutation({
    mutationFn: () => downloadStatement(accountId, month),
    onSuccess: ({ blob, fileName }) => {
      saveBlob(blob, fileName);
      notify({ title: t('statement.downloaded'), body: fileName, tone: 'success' });
    },
  });
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={id} className="text-xs font-medium text-fg-muted">
            {t('statement.month')}
          </label>
          <select
            id={id}
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
            }}
            className="min-h-9 rounded-lg border border-line-strong bg-surface px-2 text-sm text-fg"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {format.month(m, 'long')}
              </option>
            ))}
          </select>
        </div>
        <Button
          variant="secondary"
          isPending={download.isPending}
          onClick={() => {
            download.mutate();
          }}
        >
          <DownloadIcon className="size-4" />
          {t('statement.download')}
        </Button>
      </div>
      {download.isError && (
        <p role="alert" className="text-sm text-negative">
          {t('statement.failed', { message: download.error.message })}
        </p>
      )}
    </div>
  );
}
