import { Form, useActionData, useNavigation, useSearchParams } from 'react-router';
import type { loginAction } from '@/features/auth/routeData';
import { Button } from '@/shared/components/Button';

const INPUT =
  'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900';

export function LoginPage() {
  const actionData = useActionData<typeof loginAction>();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const isSubmitting = navigation.state === 'submitting';
  const error = actionData && 'error' in actionData ? actionData.error : undefined;
  const cameFromProtectedPage = searchParams.has('redirectTo');
  const sessionExpired = searchParams.get('expired') === '1';
  const signedOutElsewhere = searchParams.get('signedOut') === 'elsewhere';

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <title>Sign in · OpsConsole</title>
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-xl font-semibold">Sign in to OpsConsole</h1>
        {sessionExpired && (
          <p
            role="status"
            className="mt-2 rounded-md bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200"
          >
            Your session has expired. Please sign in again.
          </p>
        )}
        {signedOutElsewhere && (
          <p
            role="status"
            className="mt-2 rounded-md bg-slate-100 p-3 text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            You signed out in another tab.
          </p>
        )}
        {cameFromProtectedPage && !sessionExpired && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Sign in to continue to the page you requested.
          </p>
        )}
        {/* <Form> submits to this route's action without a page reload; the
            query string (redirectTo) is kept because no action URL is given. */}
        <Form method="post" noValidate className="mt-5 space-y-4">
          {error !== undefined && (
            <p
              role="alert"
              className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-300"
            >
              {error}
            </p>
          )}
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              Work e-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={INPUT}
            />
          </div>
          <Button type="submit" isLoading={isSubmitting} className="w-full">
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </Form>
        {import.meta.env.VITE_API_MOCKING === 'true' && (
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Mock API: sign in as priya.nair@opsconsole.dev (administrator), arjun.mehta@… (operator)
            or fatima.shaikh@… (viewer) with the password “opsconsole”.
          </p>
        )}
      </div>
    </main>
  );
}
