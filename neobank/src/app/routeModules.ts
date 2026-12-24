/**
 * Each page outside the landing page is its own chunk. The same import
 * functions serve the router's `lazy` and prefetching: a module that is
 * already loading or loaded is never fetched twice (the browser caches the
 * import promise).
 */
export const routeModules = {
  account: () => import('@/features/accounts/AccountPage'),
  explorer: () => import('@/features/explorer/ExplorerPage'),
  activity: () => import('@/features/activity/ActivityPage'),
  documents: () => import('@/features/kyc/KycPage'),
  status: () => import('@/features/network/NetworkStatusPage'),
} as const;

/** Which chunk a path needs. */
export function moduleFor(path: string): (() => Promise<unknown>) | undefined {
  if (/^\/accounts\/[^/]+\/explorer$/.test(path)) return routeModules.explorer;
  if (/^\/accounts\/[^/]+$/.test(path)) return routeModules.account;
  if (path === '/activity') return routeModules.activity;
  if (path === '/documents') return routeModules.documents;
  if (path === '/status') return routeModules.status;
  return undefined;
}

/**
 * Start loading a page's code when the user shows intent (pointer over a
 * link, or keyboard focus on it), usually 100–300 ms before the click.
 * Failures are ignored here: the navigation itself will retry and report.
 */
export function prefetchRoute(path: string): void {
  moduleFor(path)?.().catch(() => undefined);
}
