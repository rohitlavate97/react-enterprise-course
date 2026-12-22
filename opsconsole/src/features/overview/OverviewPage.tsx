import { useSuspenseQuery } from '@tanstack/react-query';
import { useLoaderData } from 'react-router';
import { StatCard } from '@/features/dashboard/StatCard';
import { RecentActivity } from '@/features/overview/RecentActivity';
import { OVERVIEW_USERS, type overviewLoader } from '@/features/overview/routeData';
import { usersQuery } from '@/features/users/queries';

function UserStats() {
  // The loader put this in the cache, so it never suspends here.
  const { data } = useSuspenseQuery(usersQuery(OVERVIEW_USERS));
  const users = data.content;
  const active = users.filter((user) => user.status === 'ACTIVE').length;
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      <StatCard label="Users" value={data.page.totalElements} />
      <StatCard label="Active" value={active} />
      <StatCard label="Suspended" value={users.length - active} />
    </dl>
  );
}

export function OverviewPage() {
  const { canSeeUsers, canSeeAudit } = useLoaderData<ReturnType<typeof overviewLoader>>();

  return (
    <div className="space-y-6">
      <title>Overview · OpsConsole</title>
      <div>
        <h1 className="text-2xl font-semibold">Operations overview</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Users and recent activity for your organisation.
        </p>
      </div>
      {canSeeUsers && <UserStats />}
      {canSeeAudit && <RecentActivity />}
    </div>
  );
}
