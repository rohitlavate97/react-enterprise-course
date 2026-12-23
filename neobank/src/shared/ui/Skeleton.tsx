import { cn } from '@/shared/ui/cn';

/** A placeholder block. Decorative: the region around it announces "Loading…". */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-md bg-surface-muted motion-reduce:animate-none',
        className,
      )}
    />
  );
}
