import type { QueryClient } from '@tanstack/react-query';
import { data, redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router';
import { safeRedirectTarget } from '@/features/auth/middleware';
import { getCurrentUser, signIn, signOut } from '@/features/auth/session';

/** Signed-in users who open /login go straight to where they were heading. */
export function loginLoader({ request }: LoaderFunctionArgs) {
  if (getCurrentUser()) {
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
  const result = signIn(email, password);
  if (!result.ok) return data({ error: result.error }, { status: 400 });
  const redirectTo = new URL(request.url).searchParams.get('redirectTo');
  return redirect(safeRedirectTarget(redirectTo));
}

export function logoutAction(queryClient: QueryClient) {
  return () => {
    signOut();
    // Cached data belongs to the previous user: never show it to the next one.
    queryClient.clear();
    return redirect('/login');
  };
}
