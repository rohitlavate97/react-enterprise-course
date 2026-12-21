/**
 * The three states of anything loaded asynchronously, as one discriminated
 * union. A component can never be "loading" and "failed" at the same time,
 * and TypeScript only allows access to `data` once `status` is 'success'.
 * Phase 13 generalises this pattern; Phase 10 replaces hand-made loading
 * with TanStack Query, which exposes the same three states.
 */
export type LoadState<T> =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; data: T };
