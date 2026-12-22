import { useSuspenseQuery } from '@tanstack/react-query';
import { useLoaderData } from 'react-router';
import { StatCard } from '@/features/dashboard/StatCard';
import { RecentActivity } from '@/features/overview/RecentActivity';
import { ALL_USERS, type overviewLoader } from '@/features/overview/routeData';
import { usersQuery } from '@/features/users/queries';

export function OverviewPage() {
  const { canSeeAudit } = useLoaderData<ReturnType<typeof overviewLoader>>();
  // The loader put this in the cache, so it never suspends here.
  const { data: users } = useSuspenseQuery(usersQuery(ALL_USERS));
  const active = users.filter((user) => user.status === 'ACTIVE').length;

  return (
    <div className="space-y-6">
      <title>Overview · OpsConsole</title>
      <div>
        <h1 className="text-2xl font-semibold">Operations overview</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Users and recent activity for your organisation.
        </p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Active users" value={active} />
        <StatCard label="Suspended" value={users.length - active} />
        <StatCard
          label="Administrators"
          value={users.filter((user) => user.role === 'ADMIN').length}
        />
      </dl>
      {canSeeAudit && <RecentActivity />}
    </div>
  );
}
