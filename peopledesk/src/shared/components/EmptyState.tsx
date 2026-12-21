import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  /** Optional next step, e.g. "Clear filters" or "Add employee". */
  action?: ReactNode;
}

/** Shown when there is nothing to display. Always explains why, and what to do next. */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
      <p className="font-medium text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      {action !== undefined && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
