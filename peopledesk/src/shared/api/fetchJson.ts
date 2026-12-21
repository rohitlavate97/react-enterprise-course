/**
 * A thin wrapper around fetch for JSON APIs. It turns the two ways fetch can
 * fail (network error, non-2xx response) into typed errors, and it never
 * trusts the response shape: a `parse` function validates it.
 */

export class HttpError extends Error {
  // Explicit fields: `erasableSyntaxOnly` (Phase 01) forbids constructor
  // parameter properties such as `constructor(readonly status: number)`.
  readonly status: number;
  readonly url: string;

  constructor(status: number, url: string) {
    super(`Request to ${url} failed with HTTP ${String(status)}.`);
    this.name = 'HttpError';
    this.status = status;
    this.url = url;
  }
}

export class ResponseShapeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ResponseShapeError';
  }
}

export async function fetchJson<T>(
  url: string,
  parse: (data: unknown) => T,
  init: RequestInit = {},
): Promise<T> {
  // fetch only rejects on network failure or abort; HTTP 404/500 resolve normally.
  const response = await fetch(url, { headers: { Accept: 'application/json' }, ...init });
  if (!response.ok) {
    throw new HttpError(response.status, url);
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    // e.g. an HTML error page or an SPA fallback returning index.html with 200 OK
    throw new ResponseShapeError(`Response from ${url} was not valid JSON.`);
  }
  return parse(data);
}

/** A message that is safe and useful to show to users. Details go to logs (Phase 19). */
export function userMessageFor(error: unknown): string {
  if (error instanceof HttpError) {
    return error.status >= 500
      ? `The server had a problem (HTTP ${String(error.status)}). Please try again.`
      : `The data could not be found (HTTP ${String(error.status)}).`;
  }
  if (error instanceof ResponseShapeError) {
    return 'The server sent data in an unexpected format.';
  }
  return 'Could not reach the server. Check your connection and try again.';
}
