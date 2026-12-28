import { useState, type SubmitEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { ApiError } from '@/shared/api/http';
import { useCurrentUser } from '@/shared/auth/session';
import { formText } from '@/shared/lib/form';
import { signIn } from './signIn';

const DEMO = [
  ['admin@ekart.dev', 'Administrator'],
  ['meera@ekart.dev', 'Catalogue manager'],
  ['kabir@ekart.dev', 'Catalogue editor'],
  ['sana@ekart.dev', 'Support'],
] as const;

/** Same-site paths only (the storefront's safeNextPath rule). */
function safeNext(value: string | null): string {
  return value?.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
    ? value
    : '/';
}

export function LoginPage() {
  const user = useCurrentUser();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const next = safeNext(params.get('next'));
  if (user) return <Navigate to={next} replace />;

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      await signIn(formText(data, 'email'), formText(data, 'password'));
      await navigate(next, { replace: true });
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 401
          ? 'That email and password do not match.'
          : 'Sign-in failed. Try again.',
      );
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">My-Ekart Admin</h1>
      <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="username"
            className="min-h-11 rounded-lg border border-stone-400 px-3"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="min-h-11 rounded-lg border border-stone-400 px-3"
          />
        </label>
        <button
          type="submit"
          aria-disabled={pending}
          className="min-h-11 rounded-lg bg-stone-900 font-semibold text-white aria-disabled:opacity-70"
        >
          {pending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <section aria-labelledby="demo" className="rounded-lg bg-stone-100 p-3 text-sm">
        <h2 id="demo" className="font-semibold">
          Demo accounts (password admin-demo-2026)
        </h2>
        <ul className="mt-1">
          {DEMO.map(([email, role]) => (
            <li key={email}>
              {email} – {role}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
