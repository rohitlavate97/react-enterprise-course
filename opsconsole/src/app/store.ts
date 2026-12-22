import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import type { QueryClient } from '@tanstack/react-query';
import { inviteWizardReducer } from '@/features/invitations/inviteWizardSlice';
import {
  notificationReceived,
  notificationsReducer,
} from '@/features/notifications/notificationsSlice';
import { notify as showToast } from '@/shared/notifications/notificationStore';

/** Dependencies thunks receive as `extra`: injected, so tests pass their own. */
export interface ThunkExtra {
  queryClient: QueryClient;
}

/**
 * A factory, like createRoutes(): the app and every test get their own store.
 * configureStore adds redux-thunk, the Redux DevTools connection and, in
 * development, checks that state is never mutated and stays serialisable.
 */
export function createAppStore({ queryClient }: ThunkExtra) {
  const listener = createListenerMiddleware();

  const store = configureStore({
    reducer: {
      notifications: notificationsReducer,
      inviteWizard: inviteWizardReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: { queryClient } satisfies ThunkExtra } })
        // Listeners run after the reducers, so effects see the new state.
        .prepend(listener.middleware),
    // State can contain personal data: no DevTools connection in production.
    devTools: import.meta.env.DEV,
  });

  // Side effect of an action, kept out of reducers (which must stay pure):
  // every notification added to the inbox also pops up as a toast.
  listener.startListening({
    actionCreator: notificationReceived,
    effect: ({ payload }) => {
      showToast({
        tone: payload.tone === 'warning' ? 'info' : payload.tone,
        title: payload.title,
        ...(payload.body !== undefined && { message: payload.body }),
      });
    },
  });

  return store;
}

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
