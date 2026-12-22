import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { auditQuery } from '@/features/users/queries';
import { formatDateTime } from '@/shared/utils/format';

export function RecentActivity() {
  const { data: events } = useSuspenseQuery(auditQuery());
  return (
    <section
      aria-labelledby="activity-heading"
      className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between">
        <h2 id="activity-heading" className="font-semibold">
          Recent activity
        </h2>
        <Link to="/audit" className="text-sm text-brand-700 hover:underline dark:text-brand-300">
          View audit log
        </Link>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {events.slice(0, 3).map((event) => (
          <li key={event.id}>
            <span className="text-slate-500 dark:text-slate-400">{formatDateTime(event.at)}</span> ·{' '}
            {event.actor}: {event.action}
          </li>
        ))}
      </ul>
    </section>
  );
}
