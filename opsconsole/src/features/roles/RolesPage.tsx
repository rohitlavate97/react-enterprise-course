import { useSuspenseQuery } from '@tanstack/react-query';
import { rolesQuery } from '@/features/users/queries';
import { ROLE_LABELS, type RoleSummary } from '@/features/users/user';
import { DataTable } from '@/shared/ui/DataTable';

export function RolesPage() {
  const { data: roles } = useSuspenseQuery(rolesQuery());
  return (
    <div className="space-y-4">
      <title>Roles · OpsConsole</title>
      <h1 className="text-2xl font-semibold">Roles</h1>
      <DataTable<RoleSummary>
        caption="Roles"
        rows={roles}
        getRowId={(role) => role.role}
        columns={[
          { id: 'role', header: 'Role', cell: (role) => ROLE_LABELS[role.role] },
          { id: 'description', header: 'Description', cell: (role) => role.description },
          {
            id: 'console',
            header: 'Permissions',
            cell: (role) => role.permissions.join(', '),
          },
        ]}
      />
    </div>
  );
}
