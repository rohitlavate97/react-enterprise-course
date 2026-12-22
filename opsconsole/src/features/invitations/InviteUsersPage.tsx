import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  inviteeAdded,
  inviteeChanged,
  inviteeRemoved,
  messageChanged,
  roleChosen,
  selectHasDraft,
  selectInviteeErrors,
  selectWizard,
  sendInvitations,
  stepChanged,
  STEPS,
  wizardReset,
  type WizardStep,
} from '@/features/invitations/inviteWizardSlice';
import { MAX_INVITEES } from '@/features/invitations/validation';
import { ROLE_LABELS, type Role } from '@/features/users/user';
import { Button } from '@/shared/components/Button';

const STEP_LABELS: Record<Exclude<WizardStep, 'done'>, string> = {
  people: 'People',
  access: 'Role and message',
  review: 'Review and send',
};
const ROLES: readonly Role[] = ['VIEWER', 'OPERATOR', 'ADMIN'];
const INPUT =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm aria-invalid:border-red-500 dark:border-slate-600 dark:bg-slate-900';

/**
 * A multi-step workflow whose draft lives in Redux: leave for another page
 * and come back, and the people you typed are still there. Every change is
 * an action, visible (and replayable) in Redux DevTools.
 */
export function InviteUsersPage() {
  const dispatch = useAppDispatch();
  const wizard = useAppSelector(selectWizard);
  const errors = useAppSelector(selectInviteeErrors);
  const hasDraft = useAppSelector(selectHasDraft);
  // Client-side errors appear after the first attempt to continue, not while typing.
  const [showErrors, setShowErrors] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(wizard.step);

  // A new step replaces the content: move focus to its heading (compare with
  // the last step handled, so Strict Mode's second run changes nothing).
  useEffect(() => {
    if (shownStep.current === wizard.step) return;
    shownStep.current = wizard.step;
    headingRef.current?.focus();
  }, [wizard.step]);

  const visibleErrors = showErrors ? errors : wizard.submit.fieldErrors;
  const roleMissing = showErrors && wizard.role === null;

  const goTo = (step: WizardStep) => {
    setShowErrors(true);
    dispatch(stepChanged(step));
  };

  if (wizard.step === 'done') {
    return (
      <div className="max-w-2xl space-y-4">
        <title>Invite users · OpsConsole</title>
        <h1 className="text-2xl font-semibold">Invite users</h1>
        <h2 ref={headingRef} tabIndex={-1} className="text-lg font-medium outline-none">
          {`Invited ${String(wizard.invited)} ${wizard.invited === 1 ? 'person' : 'people'}.`}
        </h2>
        <div className="flex gap-3">
          <Link to="/users" className="text-sm text-brand-700 hover:underline dark:text-brand-300">
            Back to users
          </Link>
          <button
            type="button"
            className="text-sm text-brand-700 hover:underline dark:text-brand-300"
            onClick={() => {
              setShowErrors(false);
              dispatch(wizardReset());
            }}
          >
            Invite more people
          </button>
        </div>
      </div>
    );
  }

  const stepIndex = STEPS.indexOf(wizard.step);

  return (
    <div className="max-w-2xl space-y-6">
      <title>Invite users · OpsConsole</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Invite users</h1>
        {hasDraft && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setShowErrors(false);
              dispatch(wizardReset());
            }}
          >
            Discard draft
          </Button>
        )}
      </div>

      <ol aria-label="Steps" className="flex gap-2 text-sm">
        {STEPS.map((step, index) => (
          <li
            key={step}
            aria-current={step === wizard.step ? 'step' : undefined}
            className={`rounded-full px-3 py-1 ${
              step === wizard.step
                ? 'bg-brand-600 text-white'
                : index < stepIndex
                  ? 'bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {`${String(index + 1)}. ${STEP_LABELS[step as Exclude<WizardStep, 'done'>]}`}
          </li>
        ))}
      </ol>

      <section aria-labelledby="step-heading" className="space-y-4">
        <h2
          id="step-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-lg font-medium outline-none"
        >
          {STEP_LABELS[wizard.step]}
        </h2>

        {wizard.submit.status === 'failed' && wizard.submit.error !== null && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {wizard.submit.error}
          </p>
        )}

        {wizard.step === 'people' && (
          <>
            {wizard.invitees.map((invitee, index) => {
              const emailError = visibleErrors[`${invitee.key}.email`];
              const nameError = visibleErrors[`${invitee.key}.fullName`];
              const person = `person ${String(index + 1)}`;
              return (
                <fieldset
                  key={invitee.key}
                  className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_auto] dark:border-slate-800"
                >
                  <legend className="px-1 text-xs text-slate-500">{`Person ${String(index + 1)}`}</legend>
                  <div>
                    <label htmlFor={`${invitee.key}-email`} className="text-sm font-medium">
                      E-mail <span className="sr-only">{`for ${person}`}</span>
                    </label>
                    <input
                      id={`${invitee.key}-email`}
                      type="email"
                      value={invitee.email}
                      aria-invalid={emailError !== undefined}
                      aria-describedby={emailError ? `${invitee.key}-email-error` : undefined}
                      onChange={(event) =>
                        dispatch(
                          inviteeChanged({
                            key: invitee.key,
                            field: 'email',
                            value: event.target.value,
                          }),
                        )
                      }
                      className={INPUT}
                    />
                    {emailError !== undefined && (
                      <p
                        id={`${invitee.key}-email-error`}
                        className="mt-1 text-xs text-red-700 dark:text-red-400"
                      >
                        {emailError}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor={`${invitee.key}-name`} className="text-sm font-medium">
                      Full name <span className="sr-only">{`for ${person}`}</span>
                    </label>
                    <input
                      id={`${invitee.key}-name`}
                      value={invitee.fullName}
                      aria-invalid={nameError !== undefined}
                      aria-describedby={nameError ? `${invitee.key}-name-error` : undefined}
                      onChange={(event) =>
                        dispatch(
                          inviteeChanged({
                            key: invitee.key,
                            field: 'fullName',
                            value: event.target.value,
                          }),
                        )
                      }
                      className={INPUT}
                    />
                    {nameError !== undefined && (
                      <p
                        id={`${invitee.key}-name-error`}
                        className="mt-1 text-xs text-red-700 dark:text-red-400"
                      >
                        {nameError}
                      </p>
                    )}
                  </div>
                  <div className="self-end">
                    {wizard.invitees.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${person}`}
                        onClick={() => dispatch(inviteeRemoved(invitee.key))}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </fieldset>
              );
            })}
            <div className="flex justify-between">
              <Button
                variant="secondary"
                disabled={wizard.invitees.length >= MAX_INVITEES}
                onClick={() => dispatch(inviteeAdded())}
              >
                Add another person
              </Button>
              <Button
                onClick={() => {
                  goTo('access');
                }}
              >
                Next
              </Button>
            </div>
          </>
        )}

        {wizard.step === 'access' && (
          <>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Role for everyone in this invitation</legend>
              {ROLES.map((role) => (
                <label key={role} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={wizard.role === role}
                    aria-describedby={roleMissing ? 'role-error' : undefined}
                    onChange={() => dispatch(roleChosen(role))}
                  />
                  {ROLE_LABELS[role]}
                </label>
              ))}
              {roleMissing && (
                <p id="role-error" className="text-xs text-red-700 dark:text-red-400">
                  Choose a role.
                </p>
              )}
            </fieldset>
            <div>
              <label htmlFor="invite-message" className="text-sm font-medium">
                Personal message (optional)
              </label>
              <textarea
                id="invite-message"
                value={wizard.message}
                maxLength={500}
                rows={3}
                aria-describedby="invite-message-count"
                onChange={(event) => dispatch(messageChanged(event.target.value))}
                className={INPUT}
              />
              <p id="invite-message-count" className="text-xs text-slate-500">
                {`${String(wizard.message.length)} of 500 characters`}
              </p>
            </div>
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => dispatch(stepChanged('people'))}>
                Back
              </Button>
              <Button
                onClick={() => {
                  goTo('review');
                }}
              >
                Next
              </Button>
            </div>
          </>
        )}

        {wizard.step === 'review' && (
          <>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-lg border border-slate-200 p-4 text-sm dark:border-slate-800">
              <dt className="text-slate-500">People</dt>
              <dd>
                <ul>
                  {wizard.invitees.map((invitee) => (
                    <li
                      key={invitee.key}
                    >{`${invitee.fullName.trim()} <${invitee.email.trim()}>`}</li>
                  ))}
                </ul>
              </dd>
              <dt className="text-slate-500">Role</dt>
              <dd>{wizard.role === null ? '' : ROLE_LABELS[wizard.role]}</dd>
              <dt className="text-slate-500">Message</dt>
              <dd>{wizard.message.trim() === '' ? 'None' : wizard.message}</dd>
            </dl>
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => dispatch(stepChanged('access'))}>
                Back
              </Button>
              <Button
                isLoading={wizard.submit.status === 'pending'}
                onClick={() => void dispatch(sendInvitations())}
              >
                Send invitations
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
