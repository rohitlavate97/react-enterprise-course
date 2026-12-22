import { useSuspenseQuery } from '@tanstack/react-query';
import { auditQuery } from '@/features/users/queries';
import type { AuditEvent } from '@/features/users/user';
import { DataTable } from '@/shared/ui/DataTable';
import { formatDateTime } from '@/shared/utils/format';

export function AuditPage() {
  const { data: events } = useSuspenseQuery(auditQuery());
  return (
    <div className="space-y-4">
      <title>Audit log · OpsConsole</title>
      <h1 className="text-2xl font-semibold">Audit log</h1>
      <DataTable<AuditEvent>
        caption="Audit log"
        rows={events}
        getRowId={(event) => event.id}
        columns={[
          { id: 'at', header: 'When', cell: (event) => formatDateTime(event.at) },
          { id: 'actor', header: 'Who', cell: (event) => event.actor },
          { id: 'action', header: 'What', cell: (event) => event.action },
        ]}
      />
    </div>
  );
}
