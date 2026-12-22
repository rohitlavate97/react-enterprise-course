interface WidgetSkeletonProps {
  /** Announced to screen readers: "Loading <label>…". */
  label: string;
  lines?: number;
}

/** A placeholder with the shape of the content, so the page does not jump when it arrives. */
export function WidgetSkeleton({ label, lines = 3 }: WidgetSkeletonProps) {
  return (
    <div
      aria-busy="true"
      className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <p role="status" className="sr-only">
        {`Loading ${label}…`}
      </p>
      {/* Heading plus list rows, at the same heights as a list widget's real lines. */}
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        <div className="h-6 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-3 space-y-2">
          {Array.from({ length: lines }, (_, index) => (
            <div
              key={index}
              className="h-5 rounded bg-slate-100 dark:bg-slate-800/60"
              style={{ width: `${String(90 - index * 12)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
