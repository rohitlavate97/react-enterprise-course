'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { AddToCartState } from '@/features/cart/server/actions';

/**
 * aria-disabled, not disabled: a disabled button loses focus, so a keyboard
 * user who pressed Enter was left on <body> after every add (Phase 18
 * finding). The click is still ignored while the action runs.
 */
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-disabled={pending}
      onClick={(event) => {
        if (pending) event.preventDefault();
      }}
      className="min-h-11 flex-1 rounded-control bg-brand px-6 font-semibold text-brand-fg hover:bg-brand-strong aria-disabled:opacity-70"
    >
      {pending ? 'Adding…' : 'Add to cart'}
    </button>
  );
}

/**
 * The action is passed in as a prop (a Server Action reference), which keeps
 * this component testable with a fake. useActionState gives the result of
 * the last submission; the form also works before hydration, because React
 * submits it as a normal POST and Next.js renders the returned state.
 */
export function AddToCartForm({
  productId,
  maxQuantity,
  action,
}: {
  productId: string;
  maxQuantity: number;
  action: (state: AddToCartState, formData: FormData) => Promise<AddToCartState>;
}) {
  const [state, formAction] = useActionState(action, { status: 'idle' });
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="productId" value={productId} />
      <div className="flex gap-3">
        <label htmlFor="quantity" className="sr-only">
          Quantity
        </label>
        <select
          id="quantity"
          name="quantity"
          defaultValue="1"
          className="min-h-11 rounded-control border border-line-strong bg-surface px-3"
        >
          {Array.from({ length: maxQuantity }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              Qty {n}
            </option>
          ))}
        </select>
        <SubmitButton />
      </div>
      <p
        role="status"
        className={state.status === 'error' ? 'text-sm text-negative' : 'text-sm text-positive'}
      >
        {state.message}
      </p>
    </form>
  );
}
