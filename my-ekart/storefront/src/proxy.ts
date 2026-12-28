import { NextResponse, type NextRequest } from 'next/server';
import { decryptSession, SESSION_COOKIE } from '@/features/auth/server';
import { buildCsp, createNonce, needsStrictCsp } from '@/shared/security/csp';

/**
 * Runs before every page request (Next.js 16's proxy, formerly middleware):
 * 1. Sets the Content-Security-Policy, with a fresh nonce on strict routes.
 *    Next.js reads the nonce from the request's CSP header and adds it to
 *    every script it renders.
 * 2. Sends signed-out visitors away from /account and /checkout before rendering. This is
 *    an OPTIMISTIC check: the page and every action check again in the DAL.
 */
const PROTECTED = ['/account', '/checkout'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PROTECTED.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    const session = await decryptSession(request.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      const login = new URL('/login', request.url);
      login.searchParams.set('next', pathname);
      return NextResponse.redirect(login);
    }
  }

  const isDev = process.env.NODE_ENV === 'development';
  const nonce = needsStrictCsp(pathname) ? createNonce() : undefined;
  const provider = process.env['PAYMENT_PROVIDER_ORIGIN']; // e.g. https://checkout.provider.example
  const csp = buildCsp({ nonce, isDev, formActionOrigins: provider ? [provider] : [] });
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('Content-Security-Policy', csp);
  if (nonce) requestHeaders.set('x-nonce', nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Pages only: not static files, images, or Next.js prefetches of them.
      source:
        '/((?!api|_next/static|_next/image|icon.svg|products/.+\\.png|robots.txt|sitemap.xml).*)',
    },
  ],
};
