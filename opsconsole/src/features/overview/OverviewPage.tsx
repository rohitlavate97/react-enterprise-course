import { useSuspenseQuery } from '@tanstack/react-query';
import { useLoaderData } from 'react-router';
import { StatCard } from '@/features/dashboard/StatCard';
import { RecentActivity } from '@/features/overview/RecentActivity';
import { OVERVIEW_USERS, type overviewLoader } from '@/features/overview/routeData';
import { usersQuery } from '@/features/users/queries';
import { WidgetBoundary } from '@/shared/ui/WidgetBoundary';

function UserStats() {
  // Suspends until the loader's request finishes; throws to the boundary if it failed.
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

/** Same grid and card height as UserStats, so nothing moves when the numbers arrive. */
function StatsSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-4 sm:grid-cols-3">
      <p role="status" className="sr-only">
        Loading User statistics…
      </p>
      {['Users', 'Active', 'Suspended'].map((label) => (
        <div
          key={label}
          aria-hidden="true"
          className="h-[90px] animate-pulse rounded-lg border border-slate-200 bg-white p-4 motion-reduce:animate-none dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-6 w-10 rounded bg-slate-100 dark:bg-slate-800/60" />
        </div>
      ))}
    </div>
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
      {/* Siblings, not nested: each appears as soon as its own data arrives. */}
      {canSeeUsers && (
        <WidgetBoundary title="User statistics" skeleton={<StatsSkeleton />}>
          <UserStats />
        </WidgetBoundary>
      )}
      {canSeeAudit && (
        <WidgetBoundary title="Recent activity">
          <RecentActivity />
        </WidgetBoundary>
      )}
    </div>
  );
}
