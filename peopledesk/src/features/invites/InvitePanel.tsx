import { startTransition, useActionState, useOptimistic, useState } from 'react';
import { z } from 'zod';
import {
  INVITE_ROLES,
  InviteRejectedError,
  ROLE_LABELS,
  inviteSchema,
  sendInvite,
  type Invite,
  type SendInvite,
} from '@/features/invites/invites';
import { Badge } from '@/shared/components/Badge';
import { FormField } from '@/shared/forms/FormField';
import { SubmitButton } from '@/shared/forms/SubmitButton';
import { INPUT_CLASS, fieldA11y } from '@/shared/forms/fieldA11y';

interface InviteRow extends Invite {
  pending?: boolean;
}

/** What the action returns; React passes it back in as `previous` next time. */
interface InviteFormState {
  status: 'idle' | 'success' | 'error';
  message: string | null;
  fieldErrors: { email?: string[]; role?: string[] };
  /** Submitted values, echoed back so the reset form keeps them after an error. */
  values: { email: string; role: string };
}

const INITIAL_STATE: InviteFormState = {
  status: 'idle',
  message: null,
  fieldErrors: {},
  values: { email: '', role: 'EMPLOYEE' },
};

/** FormData values are strings or Files; this form only has text fields. */
function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

interface InvitePanelProps {
  /** Injected so tests can control timing and failures. */
  send?: SendInvite;
}

/**
 * Invites colleagues with React 19 Actions: <form action>, useActionState for
 * the result, useFormStatus (in SubmitButton) for the pending state, and
 * useOptimistic to show the invitation before the server confirms it.
 */
export function InvitePanel({ send = sendInvite }: InvitePanelProps) {
  const [invites, setInvites] = useState<readonly InviteRow[]>([]);
  const [shownInvites, addOptimisticInvite] = useOptimistic(
    invites,
    (current: readonly InviteRow[], row: InviteRow) => [...current, row],
  );

  const [state, formAction] = useActionState(
    async (_previous: InviteFormState, formData: FormData): Promise<InviteFormState> => {
      const values = { email: text(formData, 'email'), role: text(formData, 'role') };
      const parsed = inviteSchema.safeParse(values);
      if (!parsed.success) {
        return {
          status: 'error',
          message: null,
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
          values,
        };
      }

      // Shown immediately; React drops it when the action finishes.
      addOptimisticInvite({ ...parsed.data, id: `pending:${parsed.data.email}`, pending: true });
      try {
        const invite = await send(parsed.data);
        // State updates after an `await` need their own transition, so React
        // shows them together with the end of the action.
        startTransition(() => {
          setInvites((current) => [...current, invite]);
        });
        return {
          ...INITIAL_STATE,
          status: 'success',
          message: `Invitation sent to ${invite.email}.`,
        };
      } catch (error) {
        return {
          status: 'error',
          message:
            error instanceof InviteRejectedError
              ? error.message
              : 'The invitation could not be sent. Please try again.',
          fieldErrors: {},
          values,
        };
      }
    },
    INITIAL_STATE,
  );

  const emailError = state.fieldErrors.email?.[0];

  return (
    <section
      aria-labelledby="invite-heading"
      className="rounded-lg border border-slate-200 bg-white p-5"
    >
      <h2 id="invite-heading" className="text-base font-semibold text-slate-900">
        Invite colleagues
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        They receive an e-mail to set up their PeopleDesk account.
      </p>

      {/* After the action finishes React resets the form's fields to their
          defaultValue, so echoing the submitted values keeps them after an error. */}
      <form
        action={formAction}
        noValidate
        className="mt-4 grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-start"
      >
        <FormField id="invite-email" label="Work e-mail" error={emailError}>
          <input
            {...fieldA11y('invite-email', emailError)}
            name="email"
            type="email"
            autoComplete="off"
            defaultValue={state.values.email}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="invite-role" label="Role">
          <select
            id="invite-role"
            name="role"
            defaultValue={state.values.role}
            className={INPUT_CLASS}
          >
            {INVITE_ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </FormField>
        <div className="sm:pt-6">
          <SubmitButton pendingLabel="Sending…">Send invite</SubmitButton>
        </div>
      </form>

      {state.message !== null && (
        <p
          role={state.status === 'error' ? 'alert' : 'status'}
          className={`mt-3 text-sm ${state.status === 'error' ? 'text-red-700' : 'text-emerald-700'}`}
        >
          {state.message}
        </p>
      )}

      {shownInvites.length > 0 && (
        <ul aria-label="Invitations" className="mt-4 divide-y divide-slate-100 text-sm">
          {shownInvites.map((invite) => (
            <li key={invite.id} className="flex items-center justify-between py-2">
              <span>
                {invite.email} · {ROLE_LABELS[invite.role]}
              </span>
              {invite.pending ? (
                <span className="text-slate-500">Sending…</span>
              ) : (
                <Badge tone="success">Sent</Badge>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
