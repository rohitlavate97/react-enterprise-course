import { NextResponse, type NextRequest } from 'next/server';
import { decryptSession, SESSION_COOKIE } from '@/server/auth/session';

/**
 * Runs before matching requests (Next.js 16 renamed middleware to proxy).
 * An OPTIMISTIC check only: it sends visitors without a valid session to the
 * sign-in page before any rendering, which is fast and avoids a flash of the
 * account page. The real authorisation happens again in the page and in
 * every Server Action, next to the data (requireSession).
 */
export async function proxy(request: NextRequest) {
  const session = await decryptSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/account/:path*'],
};
