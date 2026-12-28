'use client';

import { useActionState } from 'react';
import { placeOrder, type CheckoutState } from '../server/actions';
import type { AddressField } from '../address';

const FIELDS: {
  name: AddressField;
  label: string;
  autoComplete: string;
  inputMode?: 'numeric' | 'tel';
}[] = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name' },
  { name: 'line1', label: 'Address', autoComplete: 'street-address' },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'pincode', label: 'PIN code', autoComplete: 'postal-code', inputMode: 'numeric' },
  { name: 'phone', label: 'Mobile number', autoComplete: 'tel-national', inputMode: 'tel' },
];

/** A plain form posting to a Server Action: it works before JavaScript loads. */
export function CheckoutForm({
  idempotencyKey,
  defaultName,
}: {
  idempotencyKey: string;
  defaultName: string;
}) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {
    status: 'idle',
  });
  return (
    <form
      action={action}
      noValidate
      className="flex flex-col gap-4"
      aria-describedby={state.message ? 'checkout-message' : undefined}
    >
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      {state.message && (
        <p
          id="checkout-message"
          role="alert"
          className="rounded-control bg-negative/10 p-3 text-sm text-negative"
        >
          {state.message}
        </p>
      )}
      {FIELDS.map((field) => {
        const error = state.fieldErrors?.[field.name];
        return (
          <div key={field.name} className="flex flex-col gap-1">
            <label htmlFor={field.name} className="text-sm font-medium">
              {field.label}
            </label>
            <input
              id={field.name}
              name={field.name}
              autoComplete={field.autoComplete}
              inputMode={field.inputMode}
              required
              defaultValue={
                state.values?.[field.name] ?? (field.name === 'fullName' ? defaultName : '')
              }
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${field.name}-error` : undefined}
              className="min-h-11 rounded-control border border-line-strong bg-surface px-3 aria-invalid:border-negative"
            />
            {error && (
              <p id={`${field.name}-error`} className="text-sm text-negative">
                {error}
              </p>
            )}
          </div>
        );
      })}
      <button
        type="submit"
        aria-disabled={pending}
        onClick={(event) => {
          if (pending) event.preventDefault();
        }}
        className="min-h-11 rounded-control bg-brand font-semibold text-brand-fg aria-disabled:opacity-70"
      >
        {pending ? 'Placing order…' : 'Continue to payment'}
      </button>
      <p className="text-xs text-fg-muted">
        You will pay on the payment provider’s page. My-Ekart never sees your card details.
        (Payments in this project are simulated: no money moves.)
      </p>
    </form>
  );
}
