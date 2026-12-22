import type { UseQueryResult } from '@tanstack/react-query';
import { assertNever } from '@/shared/assert';

/**
 * Every state an async value can be in, as a discriminated union on `status`.
 * Impossible combinations cannot be written: no `data` while loading, no
 * `error` on success. Compare with three booleans (isLoading, isError,
 * hasData), which allow eight combinations for four real states.
 */
export type AsyncState<T, E = Error> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'success'; readonly data: T; readonly isRefreshing: boolean }
  | { readonly status: 'error'; readonly error: E };

export interface AsyncHandlers<T, E, R> {
  /** Defaults to `loading` when omitted. */
  idle?: () => R;
  loading: () => R;
  success: (data: T, isRefreshing: boolean) => R;
  error: (error: E) => R;
}

/** Exhaustive "pattern match": every state must be handled, checked by the compiler. */
export function matchAsync<T, E, R>(state: AsyncState<T, E>, handlers: AsyncHandlers<T, E, R>): R {
  switch (state.status) {
    case 'idle':
      return (handlers.idle ?? handlers.loading)();
    case 'loading':
      return handlers.loading();
    case 'success':
      return handlers.success(state.data, state.isRefreshing);
    case 'error':
      return handlers.error(state.error);
    default:
      return assertNever(state, 'Unknown async state');
  }
}

/**
 * TanStack Query's result is itself a discriminated union; this adapts it to
 * the app's own type, so components do not depend on a library's shape.
 */
export function fromQuery<T, E>(query: UseQueryResult<T, E>): AsyncState<T, E> {
  switch (query.status) {
    case 'pending':
      // A disabled query (enabled: false) is pending but not fetching: idle.
      return query.fetchStatus === 'idle' ? { status: 'idle' } : { status: 'loading' };
    case 'error':
      return { status: 'error', error: query.error };
    case 'success':
      return { status: 'success', data: query.data, isRefreshing: query.isFetching };
    default:
      return assertNever(query, 'Unknown query status');
  }
}
