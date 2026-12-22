import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { login } from '@/api/endpoints';
import { setAccessToken } from '@/api/tokenStore';
import { sessionEnded } from '@/app/sessionActions';
import { createAppStore } from '@/app/store';
import {
  inviteeAdded,
  inviteeChanged,
  roleChosen,
  selectInviteeErrors,
  sendInvitations,
  stepChanged,
} from '@/features/invitations/inviteWizardSlice';
import { selectNotifications } from '@/features/notifications/notificationsSlice';
import { db, DEMO_PASSWORD } from '@/mocks/data';

function setup() {
  const queryClient = new QueryClient();
  const store = createAppStore({ queryClient });
  const keys = () => store.getState().inviteWizard.invitees.map((invitee) => invitee.key);
  const fill = (index: number, email: string, fullName: string) => {
    const key = keys()[index] ?? '';
    store.dispatch(inviteeChanged({ key, field: 'email', value: email }));
    store.dispatch(inviteeChanged({ key, field: 'fullName', value: fullName }));
  };
  return { store, keys, fill, queryClient };
}

describe('invite wizard slice', () => {
  it('refuses to skip ahead past an invalid step', () => {
    const { store, fill } = setup();
    store.dispatch(stepChanged('review'));
    expect(store.getState().inviteWizard.step).toBe('people');
    fill(0, 'kabir.rao@opsconsole.dev', 'Kabir Rao');
    store.dispatch(stepChanged('review'));
    expect(store.getState().inviteWizard.step).toBe('access'); // no role yet
    store.dispatch(roleChosen('VIEWER'));
    store.dispatch(stepChanged('review'));
    expect(store.getState().inviteWizard.step).toBe('review');
  });

  it('validates rows on the client: format, names and duplicates', () => {
    const { store, keys, fill } = setup();
    store.dispatch(inviteeAdded());
    fill(0, 'not-an-email', '');
    fill(1, 'KABIR@x.dev', 'Kabir');
    store.dispatch(inviteeAdded());
    fill(2, 'kabir@x.dev ', 'K. Rao');
    const [a, , c] = keys();
    expect(selectInviteeErrors(store.getState())).toEqual({
      [`${a ?? ''}.email`]: 'Enter a valid e-mail address.',
      [`${a ?? ''}.fullName`]: 'Enter a name.',
      [`${c ?? ''}.email`]: 'Listed twice.',
    });
  });

  it('maps server field errors to rows, returns to the first step, and clears an error when edited', async () => {
    const tokens = await login('priya.nair@opsconsole.dev', DEMO_PASSWORD);
    setAccessToken(tokens.accessToken, tokens.expiresIn);
    const { store, keys, fill } = setup();
    store.dispatch(inviteeAdded());
    fill(0, 'kabir.rao@opsconsole.dev', 'Kabir Rao');
    fill(1, 'sneha.patil@opsconsole.dev', 'Sneha Again'); // already a user
    store.dispatch(roleChosen('VIEWER'));
    store.dispatch(stepChanged('review'));

    await store.dispatch(sendInvitations());

    const second = keys()[1] ?? '';
    const wizard = store.getState().inviteWizard;
    expect(wizard.step).toBe('people');
    expect(wizard.submit.fieldErrors).toEqual({ [`${second}.email`]: 'Already has an account.' });
    store.dispatch(
      inviteeChanged({ key: second, field: 'email', value: 'sneha.p@opsconsole.dev' }),
    );
    expect(store.getState().inviteWizard.submit.fieldErrors).toEqual({});
  });

  it('sends, invalidates server state, and confirms in the inbox', async () => {
    const tokens = await login('priya.nair@opsconsole.dev', DEMO_PASSWORD);
    setAccessToken(tokens.accessToken, tokens.expiresIn);
    const { store, fill, queryClient } = setup();
    queryClient.setQueryData(['users', 'list', {}], { content: [] });
    fill(0, 'kabir.rao@opsconsole.dev', 'Kabir Rao');
    store.dispatch(roleChosen('OPERATOR'));

    const result = await store.dispatch(sendInvitations()).unwrap();

    expect(result).toEqual({ invited: 1 });
    expect(store.getState().inviteWizard.step).toBe('done');
    expect(db.users.some((user) => user.email === 'kabir.rao@opsconsole.dev')).toBe(true);
    expect(queryClient.getQueryState(['users', 'list', {}])?.isInvalidated).toBe(true);
    expect(selectNotifications(store.getState())[0]?.title).toBe('Invited 1 person.');
  });

  it('discards the draft when the session ends', () => {
    const { store, fill } = setup();
    fill(0, 'kabir.rao@opsconsole.dev', 'Kabir Rao');
    store.dispatch(sessionEnded());
    expect(store.getState().inviteWizard.invitees[0]?.email).toBe('');
  });
});
