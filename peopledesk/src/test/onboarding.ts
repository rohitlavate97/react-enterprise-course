import { screen, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';

/** A small valid PDF for upload tests. */
export function pdfFile(name = 'offer-letter.pdf', bytes = 2048): File {
  return new File([new Uint8Array(bytes)], name, { type: 'application/pdf' });
}

/** Fills the wizard's first three steps with valid data and stops on Review. */
export async function completeOnboardingSteps(
  user: UserEvent,
  { email = 'kavya.iyer@peopledesk.dev' }: { email?: string } = {},
) {
  const form = screen.getByRole('form', { name: 'Onboard new hire' });
  const next = () => user.click(within(form).getByRole('button', { name: 'Next' }));

  await user.type(within(form).getByRole('textbox', { name: 'First name' }), 'Kavya');
  await user.type(within(form).getByRole('textbox', { name: 'Last name' }), 'Iyer');
  await user.type(within(form).getByRole('textbox', { name: 'E-mail' }), email);
  await next();

  await user.type(
    await within(form).findByRole('textbox', { name: 'Designation' }),
    'Data Analyst',
  );
  await next();

  const contact = await within(form).findByRole('listitem', { name: 'Emergency contact 1' });
  await user.type(within(contact).getByRole('textbox', { name: 'Name' }), 'Ravi Iyer');
  await user.type(within(contact).getByRole('textbox', { name: 'Relationship' }), 'Father');
  await user.type(within(contact).getByRole('textbox', { name: 'Phone' }), '+91 98200 55555');
  await user.upload(within(form).getByLabelText('Signed offer letter'), pdfFile());
  await next();

  await within(form).findByRole('heading', { name: 'Step 4 of 4: Review' });
  return form;
}
