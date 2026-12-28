/**
 * Content-Security-Policy for the storefront (Phase 19).
 *
 * Two levels, chosen per route by the proxy:
 * - STRICT (sign-in, account, cart, checkout, payment): scripts only with this response's nonce.
 *   These routes render per request, so Next.js can put the nonce on every
 *   script it emits. An injected <script> without the nonce does not run.
 * - STANDARD (the catalogue): inline scripts allowed, because the prerendered
 *   static shell (Partial Prerendering) is built before any request exists
 *   and cannot carry a per-request nonce. Every other directive is as strict.
 */
export const STRICT_CSP_PATHS = ['/login', '/account', '/cart', '/checkout', '/sim-pay'] as const;

export function needsStrictCsp(pathname: string): boolean {
  return STRICT_CSP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function buildCsp({
  nonce,
  isDev = false,
  formActionOrigins = [],
}: {
  nonce?: string;
  isDev?: boolean;
  /**
   * Origins a form may hand over to. Chrome applies form-action to the
   * REDIRECT after a form post too, so sending the customer to a payment
   * provider on another origin needs that origin here (Phase 20).
   */
  formActionOrigins?: readonly string[];
}): string {
  const scripts = nonce
    ? [`'self'`, `'nonce-${nonce}'`, `'strict-dynamic'`]
    : [`'self'`, `'unsafe-inline'`];
  if (isDev) scripts.push(`'unsafe-eval'`); // React's development build needs eval for debugging
  return [
    `default-src 'self'`,
    `script-src ${scripts.join(' ')}`,
    `style-src 'self' 'unsafe-inline'`, // next/font and React style attributes
    `img-src 'self' blob: data:`,
    `font-src 'self'`,
    `connect-src 'self'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    [`form-action 'self'`, ...formActionOrigins].join(' '),
    `frame-ancestors 'none'`,
    `report-uri /api/csp-report`,
    ...(isDev ? [] : ['upgrade-insecure-requests']),
  ].join('; ');
}

/** 128 random bits, base64: unguessable, and new for every response. */
export function createNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}
