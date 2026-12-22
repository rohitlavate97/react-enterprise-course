import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OnboardingWizard } from '@/features/onboarding/OnboardingWizard';
import { completeOnboardingSteps, pdfFile } from '@/test/onboarding';

const TODAY = '2026-12-21';

function setup(
  takenEmails: ReadonlySet<string> = new Set(),
  options: Parameters<typeof userEvent.setup>[0] = {},
) {
  const user = userEvent.setup(options);
  const onComplete = vi.fn();
  const props = { today: TODAY, onComplete, onCancel: vi.fn() };
  const view = render(<OnboardingWizard {...props} takenEmails={takenEmails} />);
  const field = (name: string) => screen.getByRole('textbox', { name });
  const next = () => user.click(screen.getByRole('button', { name: 'Next' }));
  return { user, onComplete, props, field, next, ...view };
}

/** Fills step 1 and moves to step 2. */
async function passStepOne(
  user: ReturnType<typeof userEvent.setup>,
  email = 'kavya.iyer@peopledesk.dev',
) {
  await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Kavya');
  await user.type(screen.getByRole('textbox', { name: 'Last name' }), 'Iyer');
  await user.type(screen.getByRole('textbox', { name: 'E-mail' }), email);
  await user.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByRole('heading', { name: 'Step 2 of 4: Job' });
}

describe('OnboardingWizard', () => {
  it('starts on step 1 with its heading focused', () => {
    setup();
    expect(screen.getByRole('heading', { name: 'Step 1 of 4: Personal details' })).toHaveFocus();
    expect(screen.getByText('1. Personal details')).toHaveAttribute('aria-current', 'step');
  });

  it('validates only the current step before moving on', async () => {
    const { field, next } = setup();
    await next();
    expect(field('First name')).toHaveFocus();
    expect(screen.getByText('First name is required.')).toBeInTheDocument();
    expect(screen.queryByText('Designation is required.')).not.toBeInTheDocument();
  });

  it('catches a duplicate e-mail on step 1', async () => {
    const { field, next, user } = setup(new Set(['kavya.iyer@peopledesk.dev']));
    await user.type(field('First name'), 'Kavya');
    await user.type(field('Last name'), 'Iyer');
    await user.type(field('E-mail'), 'Kavya.Iyer@peopledesk.dev');
    await next();
    // Zod 4 runs the cross-field rule even though later steps are still empty.
    expect(field('E-mail')).toHaveAccessibleDescription(
      'Another employee already uses this e-mail address.',
    );
  });

  it('shows and requires the contract end date only for contractors', async () => {
    const { user, next } = setup();
    await passStepOne(user);
    await user.type(screen.getByRole('textbox', { name: 'Designation' }), 'Consultant');
    expect(screen.queryByLabelText('Contract end date')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Employment type' }), 'CONTRACT');
    const endDate = screen.getByLabelText('Contract end date');
    await next();
    expect(endDate).toHaveAccessibleDescription('Contract end date is required for contractors.');

    await user.type(endDate, '2026-12-01'); // before the joining date
    await next();
    expect(endDate).toHaveAccessibleDescription(
      'Contract end date must be after the joining date.',
    );

    // Switching back hides the field and drops its rule.
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Employment type' }),
      'FULL_TIME',
    );
    await next();
    expect(
      await screen.findByRole('heading', { name: 'Step 3 of 4: Documents' }),
    ).toBeInTheDocument();
  });

  it('manages emergency contacts as a field array (1 to 3 rows)', async () => {
    const { user, next } = setup();
    await passStepOne(user);
    await user.type(screen.getByRole('textbox', { name: 'Designation' }), 'Analyst');
    await next();
    await screen.findByRole('heading', { name: 'Step 3 of 4: Documents' });

    expect(screen.getByRole('button', { name: 'Remove contact 1' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Add contact' }));
    await user.click(screen.getByRole('button', { name: 'Add contact' }));
    expect(screen.getAllByRole('listitem', { name: /Emergency contact/ })).toHaveLength(3);
    expect(screen.queryByRole('button', { name: 'Add contact' })).not.toBeInTheDocument();

    // Type into row 2, remove row 1: row 2's value moves up with it (stable ids, not indexes).
    const row2 = screen.getByRole('listitem', { name: 'Emergency contact 2' });
    await user.type(within(row2).getByRole('textbox', { name: 'Name' }), 'Anita');
    await user.click(screen.getByRole('button', { name: 'Remove contact 1' }));
    const first = screen.getByRole('listitem', { name: 'Emergency contact 1' });
    expect(within(first).getByRole('textbox', { name: 'Name' })).toHaveValue('Anita');

    await next();
    expect(
      within(first).getByRole('textbox', { name: 'Relationship' }),
    ).toHaveAccessibleDescription('Relationship is required.');
  });

  it('validates the offer letter type and size, even if the picker filter is bypassed', async () => {
    // applyAccept: false simulates a user choosing "All files" in the picker.
    const { user, next } = setup(new Set(), { applyAccept: false });
    await passStepOne(user);
    await user.type(screen.getByRole('textbox', { name: 'Designation' }), 'Analyst');
    await next();
    const input = await screen.findByLabelText('Signed offer letter');

    await user.upload(input, new File(['hello'], 'notes.txt', { type: 'text/plain' }));
    await next();
    expect(input).toHaveAccessibleDescription('PDF, up to 2 MB. Upload the offer letter as a PDF.');

    await user.upload(input, pdfFile('big.pdf', 3 * 1024 * 1024));
    await next();
    expect(input).toHaveAccessibleDescription(
      'PDF, up to 2 MB. The offer letter must be 2 MB or smaller.',
    );
  });

  it('keeps every value across steps and submits normalised data', async () => {
    const { user, onComplete } = setup();
    const form = await completeOnboardingSteps(user, { email: ' Kavya.Iyer@PeopleDesk.dev ' });

    expect(within(form).getByText('Data Analyst, Engineering')).toBeInTheDocument();
    expect(within(form).getByText('Ravi Iyer (Father)')).toBeInTheDocument();
    expect(within(form).getByText('offer-letter.pdf')).toBeInTheDocument();

    // Back to Documents: the file input is new and empty, but the file is kept.
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByText('Selected: offer-letter.pdf (2 KB)')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await user.click(await screen.findByRole('button', { name: 'Complete onboarding' }));
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: 'Kavya',
        email: 'kavya.iyer@peopledesk.dev',
        contractEndDate: null,
        emergencyContacts: [
          { name: 'Ravi Iyer', relationship: 'Father', phone: '+91 98200 55555' },
        ],
        offerLetter: expect.any(File) as File,
      }),
    );
  });

  it('sends the user back to the step with the error when a final check fails', async () => {
    const { user, onComplete, props, rerender } = setup();
    await completeOnboardingSteps(user, { email: 'kavya@peopledesk.dev' });

    // Meanwhile another admin onboards the same person: the e-mail is now taken.
    rerender(<OnboardingWizard {...props} takenEmails={new Set(['kavya@peopledesk.dev'])} />);
    await user.click(screen.getByRole('button', { name: 'Complete onboarding' }));

    expect(
      await screen.findByRole('heading', { name: 'Step 1 of 4: Personal details' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription(
      'Another employee already uses this e-mail address.',
    );
    expect(onComplete).not.toHaveBeenCalled();
  });
});
