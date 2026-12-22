import { useState } from 'react';
import { ROLE_LABELS, type User } from '@/features/users/user';
import { Badge } from '@/shared/components/Badge';
import { ChevronDownIcon } from '@/shared/components/icons';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { DataTable, type Column } from '@/shared/ui/DataTable';
import { Dropdown } from '@/shared/ui/dropdown';
import { formatDateTime } from '@/shared/utils/format';

interface PendingAction {
  user: User;
  action: 'suspend' | 'reactivate';
}

interface UsersPanelProps {
  users: readonly User[];
  onChangeStatus: (userId: string, status: User['status']) => void;
}

/**
 * A business component: it composes generic pieces (DataTable, Dropdown,
 * ConfirmDialog) and adds OpsConsole's rules (who can be suspended, wording).
 */
export function UsersPanel({ users, onChangeStatus }: UsersPanelProps) {
  const [pending, setPending] = useState<PendingAction | null>(null);

  const columns: Column<User>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (user) => (
        <div>
          <div className="font-medium">{user.name}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
        </div>
      ),
    },
    { id: 'role', header: 'Role', cell: (user) => ROLE_LABELS[user.role] },
    {
      id: 'status',
      header: 'Status',
      cell: (user) =>
        user.status === 'ACTIVE' ? (
          <Badge tone="success">Active</Badge>
        ) : (
          <Badge tone="warning">Suspended</Badge>
        ),
    },
    { id: 'lastActive', header: 'Last active', cell: (user) => formatDateTime(user.lastActiveAt) },
    {
      id: 'actions',
      header: 'Actions',
      hideHeader: true,
      align: 'end',
      cell: (user) => (
        <Dropdown>
          <Dropdown.Trigger size="sm" variant="ghost" aria-label={`Actions for ${user.name}`}>
            <ChevronDownIcon className="size-4" />
          </Dropdown.Trigger>
          <Dropdown.Menu align="end">
            {user.status === 'ACTIVE' ? (
              <Dropdown.Item
                tone="danger"
                disabled={user.role === 'ADMIN'}
                onSelect={() => {
                  setPending({ user, action: 'suspend' });
                }}
              >
                Suspend
              </Dropdown.Item>
            ) : (
              <Dropdown.Item
                onSelect={() => {
                  setPending({ user, action: 'reactivate' });
                }}
              >
                Reactivate
              </Dropdown.Item>
            )}
          </Dropdown.Menu>
        </Dropdown>
      ),
    },
  ];

  const isSuspend = pending?.action === 'suspend';

  return (
    <>
      <DataTable caption="Users" columns={columns} rows={users} getRowId={(user) => user.id} />
      <ConfirmDialog
        open={pending !== null}
        title={
          isSuspend ? `Suspend ${pending.user.name}?` : `Reactivate ${pending?.user.name ?? ''}?`
        }
        description={
          isSuspend
            ? 'They are signed out immediately and cannot sign in until reactivated.'
            : 'They can sign in again with their existing role.'
        }
        confirmLabel={isSuspend ? 'Suspend user' : 'Reactivate user'}
        tone={isSuspend ? 'danger' : 'default'}
        onCancel={() => {
          setPending(null);
        }}
        onConfirm={() => {
          if (pending) onChangeStatus(pending.user.id, isSuspend ? 'SUSPENDED' : 'ACTIVE');
          setPending(null);
        }}
      />
    </>
  );
}
