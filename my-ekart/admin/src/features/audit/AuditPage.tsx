import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { auditEntryDto } from '@/shared/api/contract';
import { http } from '@/shared/api/http';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { PageHeader } from '@/shared/ui/PageHeader';

const time = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Kolkata',
});

/** Who changed what, written by the server for every change. Read-only by design. */
export function AuditPage() {
  const entries = useQuery({
    queryKey: ['audit'],
    queryFn: () => http('/audit', z.array(auditEntryDto)),
  });
  return (
    <>
      <PageHeader title="Audit log" />
      {entries.isError && <ErrorMessage error={entries.error} />}
      {entries.data?.length === 0 && <p>No changes yet.</p>}
      <ol className="flex flex-col gap-2">
        {entries.data?.map((entry) => (
          <li key={entry.id} className="rounded-xl bg-white p-4 text-sm">
            <p className="font-medium">
              {entry.actor} · {entry.action} · {entry.target}
            </p>
            <p className="text-stone-600">{entry.detail}</p>
            <time dateTime={entry.at} className="text-xs text-stone-500">
              {time.format(new Date(entry.at))}
            </time>
          </li>
        ))}
      </ol>
    </>
  );
}
