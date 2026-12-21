interface StartupErrorProps {
  error: unknown;
}

/** Shown instead of the app when configuration is invalid at start-up. */
export function StartupError({ error }: StartupErrorProps) {
  const message = error instanceof Error ? error.message : 'Unknown start-up error.';

  return (
    <main className="mx-auto mt-24 max-w-xl rounded-lg border border-red-200 bg-white p-8 shadow-sm">
      <h1 className="text-xl font-semibold text-red-700">PeopleDesk could not start</h1>
      <p className="mt-3 text-slate-700">{message}</p>
      <p className="mt-4 text-sm text-slate-500">
        If you are a user, please contact support. If you are a developer, check your{' '}
        <code className="rounded bg-slate-100 px-1">.env</code> files and restart the dev server.
      </p>
    </main>
  );
}
