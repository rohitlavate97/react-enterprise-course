import createClient from 'openapi-fetch';
import type { paths } from '@/api/schema';

/**
 * openapi-fetch: a fetch wrapper typed entirely from the generated `paths`.
 * The URL template, path and query parameters, request body and response
 * type of every call are checked against the OpenAPI contract at compile
 * time. An absolute base URL: Node's fetch (tests) rejects relative URLs.
 */
export const apiClient = createClient<paths>({
  baseUrl: `${window.location.origin}/api/v1`,
  // Look fetch up on every call. createClient() otherwise keeps the fetch
  // that existed at import time, so anything installed later (MSW in tests,
  // monitoring wrappers) is silently bypassed (Phase 13 finding).
  fetch: (request) => globalThis.fetch(request),
});
