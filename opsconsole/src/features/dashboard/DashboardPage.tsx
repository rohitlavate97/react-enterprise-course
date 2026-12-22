import { useState } from 'react';
import { StatCard } from '@/features/dashboard/StatCard';
import { ROLE_LABELS, type AuditEvent, type RoleSummary, type User } from '@/features/users/user';
import { AUDIT_EVENTS, ROLES, USERS } from '@/features/users/users.mock';
import { UsersPanel } from '@/features/users/UsersPanel';
import { DataTable } from '@/shared/ui/DataTable';
import { Tabs } from '@/shared/ui/tabs';
import { formatDateTime } from '@/shared/utils/format';

export function DashboardPage() {
  const [users, setUsers] = useState<readonly User[]>(USERS);
  const [notice, setNotice] = useState('');

  // Derived from users: never stored separately.
  const active = users.filter((user) => user.status === 'ACTIVE').length;
  const admins = users.filter((user) => user.role === 'ADMIN').length;

  function changeStatus(userId: string, status: User['status']) {
    const user = users.find((candidate) => candidate.id === userId);
    setUsers((current) =>
      current.map((candidate) => (candidate.id === userId ? { ...candidate, status } : candidate)),
    );
    if (user) {
      setNotice(`${user.name} is now ${status === 'ACTIVE' ? 'active' : 'suspended'}.`);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Operations overview</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Users, roles and recent activity for your organisation.
        </p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Active users" value={active} />
        <StatCard label="Suspended" value={users.length - active} />
        <StatCard label="Administrators" value={admins} hint="Cannot be suspended here" />
      </dl>

      {/* Always rendered, so screen readers notice when its text changes. */}
      <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
        {notice}
      </p>

      <Tabs defaultValue="users">
        <Tabs.List label="Overview sections">
          <Tabs.Tab value="users">Users</Tabs.Tab>
          <Tabs.Tab value="roles">Roles</Tabs.Tab>
          <Tabs.Tab value="audit">Audit log</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="users">
          <UsersPanel users={users} onChangeStatus={changeStatus} />
        </Tabs.Panel>
        <Tabs.Panel value="roles">
          <DataTable<RoleSummary>
            caption="Roles"
            rows={ROLES}
            getRowId={(role) => role.role}
            columns={[
              { id: 'role', header: 'Role', cell: (role) => ROLE_LABELS[role.role] },
              { id: 'description', header: 'Description', cell: (role) => role.description },
              {
                id: 'permissions',
                header: 'Permissions',
                align: 'end',
                cell: (role) => role.permissions,
              },
            ]}
          />
        </Tabs.Panel>
        <Tabs.Panel value="audit">
          <DataTable<AuditEvent>
            caption="Audit log"
            rows={AUDIT_EVENTS}
            getRowId={(event) => event.id}
            columns={[
              { id: 'at', header: 'When', cell: (event) => formatDateTime(event.at) },
              { id: 'actor', header: 'Who', cell: (event) => event.actor },
              { id: 'action', header: 'What', cell: (event) => event.action },
            ]}
          />
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
