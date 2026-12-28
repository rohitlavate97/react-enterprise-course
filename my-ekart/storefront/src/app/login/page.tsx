import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { LoginForm } from '@/features/auth';
import { safeNextPath } from '@/features/auth';
import { getCurrentUser } from '@/features/auth/server';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

/**
 * A strict-CSP route (see shared/security/csp.ts): rendered per request,
 * so every script can carry this response's nonce. No static shell.
 */
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  await connection();
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <Suspense fallback={<div className="h-72" />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
      <p className="rounded-control bg-surface-muted p-3 text-sm text-fg-muted">
        Demo account: rohit@example.com, password ekart-demo-2026.
      </p>
    </div>
  );
}

async function LoginContent({ searchParams }: Pick<PageProps<'/login'>, 'searchParams'>) {
  const next = safeNextPath((await searchParams)['next']);
  if (await getCurrentUser()) redirect(next);
  return <LoginForm next={next} />;
}
