import { z } from 'zod';

export const INVITE_ROLES = ['EMPLOYEE', 'MANAGER', 'HR_ADMIN'] as const;
export type InviteRole = (typeof INVITE_ROLES)[number];

export const ROLE_LABELS: Record<InviteRole, string> = {
  EMPLOYEE: 'Employee',
  MANAGER: 'Manager',
  HR_ADMIN: 'HR admin',
};

export const inviteSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'E-mail is required.')
    .pipe(z.email('Enter a valid e-mail address.')),
  role: z.enum(INVITE_ROLES, 'Choose a role.'),
});

export type InviteInput = z.output<typeof inviteSchema>;

export interface Invite extends InviteInput {
  id: string;
}

export type SendInvite = (input: InviteInput) => Promise<Invite>;

/** The server refused the invitation for a reason the user can fix. */
export class InviteRejectedError extends Error {
  override name = 'InviteRejectedError';
}

export const COMPANY_DOMAIN = '@peopledesk.dev';

/**
 * Simulated server call (a real API arrives with OpsConsole in Phase 10):
 * waits 800 ms, and refuses addresses outside the company domain.
 */
export const sendInvite: SendInvite = async (input) => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (!input.email.endsWith(COMPANY_DOMAIN)) {
    throw new InviteRejectedError(`Only ${COMPANY_DOMAIN} addresses can be invited.`);
  }
  return { id: crypto.randomUUID(), ...input };
};
