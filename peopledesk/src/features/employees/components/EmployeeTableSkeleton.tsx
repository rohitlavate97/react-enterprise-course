interface EmployeeTableSkeletonProps {
  rows?: number;
}

/**
 * Placeholder shown while employees load. A skeleton keeps the layout stable
 * (no jump when data arrives) and signals progress better than a spinner.
 */
export function EmployeeTableSkeleton({ rows = 5 }: EmployeeTableSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
    >
      <span className="sr-only">Loading employees…</span>
      {Array.from({ length: rows }, (_, index) => (
        // Index keys are fine here: the list is static, never reordered, and has no state.
        <div key={index} aria-hidden="true" className="flex animate-pulse items-center gap-3">
          <div className="size-8 rounded-full bg-slate-200" />
          <div className="h-3 w-48 rounded bg-slate-200" />
          <div className="ml-auto h-3 w-24 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
