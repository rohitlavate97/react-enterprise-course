import { useEffect, useState } from 'react';
import { fetchJson, userMessageFor } from '@/shared/api/fetchJson';
import type { LoadState } from '@/shared/types/loadState';

interface Completed<T> {
  /** Which request this result belongs to. */
  key: string;
  state: LoadState<T>;
}

/**
 * TEACHING VERSION. Fetches JSON and exposes it as a LoadState.
 * Phase 10 replaces this with TanStack Query, which adds caching, retries,
 * deduplication and background refresh. Read this to understand what that
 * library does for you, not as something to copy into production.
 *
 * `parse` must be a stable function (defined at module level), because it is
 * a dependency of the effect.
 */
export function useFetch<T>(
  url: string,
  parse: (data: unknown) => T,
): { state: LoadState<T>; reload: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [completed, setCompleted] = useState<Completed<T> | null>(null);

  // Each distinct request has a key. A new URL or a reload changes the key.
  const requestKey = `${url}#${String(attempt)}`;

  useEffect(() => {
    // Synchronise with an external system: the network.
    const controller = new AbortController();

    fetchJson(url, parse, { signal: controller.signal })
      .then((data) => {
        setCompleted({ key: requestKey, state: { status: 'success', data } });
      })
      .catch((error: unknown) => {
        // Aborted because the URL changed or the component unmounted: ignore.
        if (controller.signal.aborted) return;
        setCompleted({
          key: requestKey,
          state: { status: 'error', message: userMessageFor(error) },
        });
      });

    // Cleanup: cancel the request if the effect re-runs or the component unmounts.
    return () => {
      controller.abort();
    };
  }, [url, parse, requestKey]);

  // Derived: if the latest result belongs to an older request, we are loading.
  // No setState({ status: 'loading' }) inside the effect is needed.
  const state: LoadState<T> =
    completed?.key === requestKey ? completed.state : { status: 'loading' };

  function reload() {
    setAttempt((previous) => previous + 1);
  }

  return { state, reload };
}
