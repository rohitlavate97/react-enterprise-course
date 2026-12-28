'use client';

import { useActionState } from 'react';
import { login, type LoginState } from '@/features/auth/server/actions';

const field = 'min-h-11 rounded-control border border-line-strong bg-surface px-3';

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <p role="alert" className="rounded-control bg-red-50 p-3 text-sm text-negative">
          {state.error}
        </p>
      )}
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          aria-invalid={state.fieldErrors?.email ? true : undefined}
          aria-describedby={state.fieldErrors?.email ? 'email-error' : undefined}
          className={field}
        />
        {state.fieldErrors?.email && (
          <p id="email-error" className="text-sm text-negative">
            {state.fieldErrors.email}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={state.fieldErrors?.password ? true : undefined}
          aria-describedby={state.fieldErrors?.password ? 'password-error' : undefined}
          className={field}
        />
        {state.fieldErrors?.password && (
          <p id="password-error" className="text-sm text-negative">
            {state.fieldErrors.password}
          </p>
        )}
      </div>
      <button
        type="submit"
        // aria-disabled keeps keyboard focus on the button (see AddToCartForm).
        aria-disabled={pending}
        onClick={(event) => {
          if (pending) event.preventDefault();
        }}
        className="min-h-11 rounded-control bg-brand font-semibold text-brand-fg hover:bg-brand-strong aria-disabled:opacity-70"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
