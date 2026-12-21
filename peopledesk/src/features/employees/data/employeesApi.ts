/**
 * Where PeopleDesk loads employees from until the real API arrives (Phase 10).
 * The data is a static JSON file served by Vite from public/mock-api/.
 *
 * Development-only switches (ignored in production builds):
 *   ?api=broken  → requests a file that does not exist (HTTP 404)
 */
export function employeesUrl(search: string = window.location.search): string {
  const base = `${import.meta.env.BASE_URL}mock-api/`;
  if (import.meta.env.DEV && new URLSearchParams(search).get('api') === 'broken') {
    return `${base}missing.json`;
  }
  return `${base}employees.json`;
}
