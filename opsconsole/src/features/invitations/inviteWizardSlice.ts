import { createSelector, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import { sendInvitations as postInvitations } from '@/api/endpoints';
import { ApiError } from '@/api/errors';
import { createAppAsyncThunk } from '@/app/hooks';
import { sessionEnded } from '@/app/sessionActions';
import type { RootState } from '@/app/store';
import {
  mapServerFieldErrors,
  MAX_INVITEES,
  validateInvitees,
  type DraftInvitee,
} from '@/features/invitations/validation';
import { notificationReceived } from '@/features/notifications/notificationsSlice';
import type { Role } from '@/features/users/user';

export type WizardStep = 'people' | 'access' | 'review' | 'done';
export const STEPS: readonly WizardStep[] = ['people', 'access', 'review'];

interface InviteWizardState {
  step: WizardStep;
  invitees: DraftInvitee[];
  role: Role | null;
  message: string;
  submit: {
    status: 'idle' | 'pending' | 'failed';
    error: string | null;
    /** Server field errors, mapped to row keys. */
    fieldErrors: Record<string, string>;
  };
  invited: number;
}

const emptyInvitee = (): DraftInvitee => ({ key: nanoid(), email: '', fullName: '' });

function initialState(): InviteWizardState {
  return {
    step: 'people',
    invitees: [emptyInvitee()],
    role: null,
    message: '',
    submit: { status: 'idle', error: null, fieldErrors: {} },
    invited: 0,
  };
}

interface SendRejection {
  message: string;
  fieldErrors: Record<string, string>;
}

/**
 * The submit is a thunk: it reads the draft from the store, calls the API,
 * then refreshes server state through the injected QueryClient and drops a
 * confirmation into the inbox. Components only dispatch it.
 */
export const sendInvitations = createAppAsyncThunk<
  { invited: number },
  undefined,
  { rejectValue: SendRejection }
>('inviteWizard/send', async (_, { getState, dispatch, extra, rejectWithValue }) => {
  const { invitees, role, message } = getState().inviteWizard;
  if (role === null) return rejectWithValue({ message: 'Choose a role.', fieldErrors: {} });
  try {
    const result = await postInvitations({
      invitees: invitees.map(({ email, fullName }) => ({
        email: email.trim(),
        fullName: fullName.trim(),
      })),
      role,
      ...(message.trim() !== '' && { message: message.trim() }),
    });
    await Promise.all([
      extra.queryClient.invalidateQueries({ queryKey: ['users'] }),
      extra.queryClient.invalidateQueries({ queryKey: ['audit'] }),
    ]);
    dispatch(
      notificationReceived({
        tone: 'success',
        title: `Invited ${String(result.invited)} ${result.invited === 1 ? 'person' : 'people'}.`,
      }),
    );
    return result;
  } catch (error) {
    if (error instanceof ApiError) {
      return rejectWithValue({
        message: error.message,
        fieldErrors: mapServerFieldErrors(error.fieldErrors, invitees),
      });
    }
    throw error;
  }
});

const inviteWizardSlice = createSlice({
  name: 'inviteWizard',
  initialState,
  reducers: {
    inviteeAdded: (state) => {
      if (state.invitees.length < MAX_INVITEES) state.invitees.push(emptyInvitee());
    },
    inviteeChanged: (
      state,
      action: PayloadAction<{ key: string; field: 'email' | 'fullName'; value: string }>,
    ) => {
      const { key, field, value } = action.payload;
      const invitee = state.invitees.find((candidate) => candidate.key === key);
      if (invitee) invitee[field] = value;
      // The server's complaint about this field no longer applies.
      Reflect.deleteProperty(state.submit.fieldErrors, `${key}.${field}`);
    },
    inviteeRemoved: (state, action: PayloadAction<string>) => {
      if (state.invitees.length > 1) {
        state.invitees = state.invitees.filter((invitee) => invitee.key !== action.payload);
      }
    },
    roleChosen: (state, action: PayloadAction<Role>) => {
      state.role = action.payload;
    },
    messageChanged: (state, action: PayloadAction<string>) => {
      state.message = action.payload;
    },
    /** Guarded: a step is reachable only when every earlier step is valid. */
    stepChanged: (state, action: PayloadAction<WizardStep>) => {
      const target = STEPS.indexOf(action.payload);
      const firstInvalid = firstInvalidStep(state);
      if (target === -1) return;
      state.step =
        firstInvalid !== null && STEPS.indexOf(firstInvalid) < target
          ? firstInvalid
          : action.payload;
    },
    wizardReset: () => initialState(),
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendInvitations.pending, (state) => {
        state.submit = { status: 'pending', error: null, fieldErrors: {} };
      })
      .addCase(sendInvitations.fulfilled, (state, action) => {
        state.step = 'done';
        state.invited = action.payload.invited;
        state.submit = { status: 'idle', error: null, fieldErrors: {} };
      })
      .addCase(sendInvitations.rejected, (state, action) => {
        const rejection = action.payload;
        state.submit = {
          status: 'failed',
          error: rejection?.message ?? 'The invitations could not be sent.',
          fieldErrors: rejection?.fieldErrors ?? {},
        };
        // Problems with people's details are fixed on the first step.
        if (Object.keys(state.submit.fieldErrors).length > 0) state.step = 'people';
      })
      .addCase(sessionEnded, () => initialState());
  },
});

function firstInvalidStep(state: InviteWizardState): WizardStep | null {
  if (Object.keys(validateInvitees(state.invitees)).length > 0) return 'people';
  if (state.role === null) return 'access';
  return null;
}

export const {
  inviteeAdded,
  inviteeChanged,
  inviteeRemoved,
  roleChosen,
  messageChanged,
  stepChanged,
  wizardReset,
} = inviteWizardSlice.actions;
export const inviteWizardReducer = inviteWizardSlice.reducer;

export const selectWizard = (state: RootState) => state.inviteWizard;

/** Client errors merged with the server's: shown next to the fields. */
export const selectInviteeErrors = createSelector(
  [
    (state: RootState) => state.inviteWizard.invitees,
    (state: RootState) => state.inviteWizard.submit.fieldErrors,
  ],
  (invitees, serverErrors) => ({ ...validateInvitees(invitees), ...serverErrors }),
);

/** True when the user has typed something worth keeping. */
export const selectHasDraft = createSelector(
  [selectWizard],
  (wizard) =>
    wizard.step !== 'done' &&
    (wizard.role !== null ||
      wizard.message.trim() !== '' ||
      wizard.invitees.some(
        (invitee) => invitee.email.trim() !== '' || invitee.fullName.trim() !== '',
      )),
);
