import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/shared/ui/cn';

/** A surface. Semantic: pass `as`-free children; use <section>/<article> inside if needed. */
export function Card({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return (
    <div
      className={cn('rounded-card border border-line bg-surface shadow-card', className)}
      {...props}
    />
  );
}
