import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useLoaderData, useRouteLoaderData } from 'react-router';
import type { rootLoader } from '@/app/rootLoader';
import { hasPermission } from '@/features/auth/permissions';
import { userQuery } from '@/features/users/queries';
import type { userLoader } from '@/features/users/routeData';
import { useUpdateUserStatus } from '@/features/users/useUpdateUserStatus';
import { ROLE_LABELS } from '@/features/users/user';
import { Badge } from '@/shared/components/Badge';
import { Button } from '@/shared/components/Button';
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog';
import { formatDateTime } from '@/shared/utils/format';

export function UserDetailPage() {
  const { id } = useLoaderData<ReturnType<typeof userLoader>>();
  const { data: user } = useSuspenseQuery(userQuery(id));
  const session = useRouteLoaderData<typeof rootLoader>('root');
  const mutation = useUpdateUserStatus(id);
  const [confirming, setConfirming] = useState(false);

  const isActive = user.status === 'ACTIVE';
  // The UI mirrors the server's rules to avoid offering doomed actions;
  // the server enforces them (403/409) regardless.
  const canChange =
    session !== undefined &&
    hasPermission(session.user, 'users:write') &&
    user.role !== 'ADMIN' &&
    user.id !== session.user.id;

  return (
    <div className="max-w-2xl space-y-6">
      <title>{`${user.fullName} · Users · OpsConsole`}</title>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{user.fullName}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{user.email}</p>
        </div>
        {canChange && (
          <Button
            variant={isActive ? 'danger' : 'primary'}
            isLoading={mutation.isPending}
            onClick={() => {
              setConfirming(true);
            }}
          >
            {isActive ? 'Suspend user' : 'Reactivate user'}
          </Button>
        )}
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 rounded-lg border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
        <dt className="text-slate-500 dark:text-slate-400">Role</dt>
        <dd>{ROLE_LABELS[user.role]}</dd>
        <dt className="text-slate-500 dark:text-slate-400">Status</dt>
        <dd>
          <Badge tone={isActive ? 'success' : 'warning'}>{isActive ? 'Active' : 'Suspended'}</Badge>
        </dd>
        <dt className="text-slate-500 dark:text-slate-400">Last active</dt>
        <dd>{formatDateTime(user.lastActiveAt)}</dd>
      </dl>

      <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
        {mutation.isSuccess
          ? `${mutation.data.fullName} is now ${mutation.data.status === 'ACTIVE' ? 'active' : 'suspended'}.`
          : ''}
      </p>
      {mutation.isError && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {mutation.error.message}
          {mutation.error.traceId !== undefined && ` (reference ${mutation.error.traceId})`}
        </p>
      )}

      <ConfirmDialog
        open={confirming}
        title={isActive ? `Suspend ${user.fullName}?` : `Reactivate ${user.fullName}?`}
        description={
          isActive
            ? 'They are signed out immediately and cannot sign in until reactivated.'
            : 'They can sign in again with their existing role.'
        }
        confirmLabel={isActive ? 'Suspend user' : 'Reactivate user'}
        tone={isActive ? 'danger' : 'default'}
        onCancel={() => {
          setConfirming(false);
        }}
        onConfirm={() => {
          setConfirming(false);
          mutation.mutate(isActive ? 'SUSPENDED' : 'ACTIVE');
        }}
      />
    </div>
  );
}
