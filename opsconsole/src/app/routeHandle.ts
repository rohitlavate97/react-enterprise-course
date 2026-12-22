/** Extra data attached to routes via `handle`; read back with useMatches(). */
export interface RouteHandle {
  /** Breadcrumb label: fixed text, or computed from the route's loader data. */
  crumb?: string | ((loaderData: unknown) => string);
}

export function isRouteHandle(value: unknown): value is RouteHandle {
  return typeof value === 'object' && value !== null && 'crumb' in value;
}

/** Reads `name` from a user loader's data, if there is any. */
export function userNameFromLoaderData(loaderData: unknown): string | undefined {
  if (typeof loaderData === 'object' && loaderData !== null && 'name' in loaderData) {
    return typeof loaderData.name === 'string' ? loaderData.name : undefined;
  }
  return undefined;
}
