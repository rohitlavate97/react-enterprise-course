import type { QueryClient } from '@tanstack/react-query';
import { data, redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { ApiError } from '@/api/errors';
import { safeRedirectTarget } from '@/features/auth/middleware';
import { restoreSession, signIn, signOut } from '@/features/auth/session';

/** Signed-in users (including after a reload) skip the login page. */
export async function loginLoader({ request }: LoaderFunctionArgs) {
  if (await restoreSession()) {
    throw redirect(safeRedirectTarget(new URL(request.url).searchParams.get('redirectTo')));
  }
  return null;
}

export async function loginAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const email = formData.get('email');
  const password = formData.get('password');
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    email.trim() === '' ||
    password === ''
  ) {
    return data({ error: 'Enter your e-mail and password.' }, { status: 400 });
  }
  try {
    await signIn(email, password);
  } catch (error) {
    const message =
      error instanceof ApiError && error.status === 401
        ? error.message
        : 'Could not sign in. Please try again.';
    return data({ error: message }, { status: 400 });
  }
  return redirect(safeRedirectTarget(new URL(request.url).searchParams.get('redirectTo')));
}

export function logoutAction(queryClient: QueryClient) {
  return async () => {
    await signOut().catch(() => undefined); // signed out locally even if the server is unreachable
    // sessionEvents.ts also clears the cache and resets Redux when the user
    // disappears; clearing here too keeps this action correct on its own.
    queryClient.clear(); // the next user must never see this user's cached data
    return redirect('/login');
  };
}
