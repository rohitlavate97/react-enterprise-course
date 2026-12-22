export interface DraftInvitee {
  /** Stable identity for React keys and error mapping (the index can change). */
  key: string;
  email: string;
  fullName: string;
}

export const MAX_INVITEES = 10;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Client-side checks, keyed `${key}.email` / `${key}.fullName`. The server checks again. */
export function validateInvitees(invitees: readonly DraftInvitee[]): Record<string, string> {
  const errors: Record<string, string> = {};
  const seen = new Set<string>();
  for (const { key, email, fullName } of invitees) {
    const normalised = email.trim().toLowerCase();
    if (!EMAIL.test(normalised)) errors[`${key}.email`] = 'Enter a valid e-mail address.';
    else if (seen.has(normalised)) errors[`${key}.email`] = 'Listed twice.';
    seen.add(normalised);
    if (fullName.trim() === '') errors[`${key}.fullName`] = 'Enter a name.';
  }
  return errors;
}

/** "invitees[1].email" (the API's field path) → "<key of row 1>.email". */
export function mapServerFieldErrors(
  fieldErrors: Readonly<Record<string, string>>,
  invitees: readonly DraftInvitee[],
): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const [field, message] of Object.entries(fieldErrors)) {
    const match = /^invitees\[(\d+)\]\.(email|fullName)$/.exec(field);
    const invitee = match ? invitees[Number(match[1])] : undefined;
    if (match && invitee) mapped[`${invitee.key}.${String(match[2])}`] = message;
  }
  return mapped;
}
