import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { decryptSession, SESSION_COOKIE, type SessionPayload } from './session';

export interface CurrentUser {
  id: string;
  fullName: string;
  email: string;
}

/**
 * The Data Access Layer's single way to read the session. React's cache()
 * deduplicates it within one request, so the layout's account link, the page
 * and any action can all call it without decrypting the cookie three times.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  return decryptSession((await cookies()).get(SESSION_COOKIE)?.value);
});

/** A narrow user for rendering: never the token. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();
  return session ? { id: session.userId, fullName: session.fullName, email: session.email } : null;
}

/**
 * For pages and actions that need a signed-in user. This, not the proxy, is
 * the security check: it runs next to the data, on every request.
 */
export async function requireSession(nextPath: string): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return session;
}
