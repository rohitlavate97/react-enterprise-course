import type { QueryClient } from '@tanstack/react-query';
import type { DataRouter } from 'react-router';
import { onSessionExpired } from '@/api/http';
import { sessionEnded } from '@/app/sessionActions';
import type { AppStore } from '@/app/store';
import { onSignOutElsewhere } from '@/features/auth/authChannel';
import { useAuthStore } from '@/features/auth/authStore';
import { forgetLocalSession } from '@/features/auth/session';

interface SessionWiring {
  router: DataRouter;
  queryClient: QueryClient;
  store: AppStore;
}

function sendToLogin(router: DataRouter, reason: 'expired' | 'elsewhere'): void {
  const { pathname, search } = router.state.location;
  const query =
    reason === 'expired'
      ? `expired=1&redirectTo=${encodeURIComponent(`${pathname}${search}`)}`
      : 'signedOut=elsewhere';
  void router.navigate(`/login?${query}`);
}

/**
 * Everything that must happen when a session ends, in one place, used by
 * main.tsx and by the test helper so both behave the same. Returns cleanup.
 */
export function wireSessionEvents({ router, queryClient, store }: SessionWiring): () => void {
  // Zustand → Redux: whenever the user disappears (sign-out, expiry, another
  // tab), user-specific Redux state and cached server data are dropped.
  const unsubscribeAuth = useAuthStore.subscribe((state, previous) => {
    if (previous.user !== null && state.user === null) {
      store.dispatch(sessionEnded());
      queryClient.clear();
    }
  });

  // A refresh failed mid-session: sign in again, then come back here.
  const unsubscribeExpired = onSessionExpired(() => {
    sendToLogin(router, 'expired');
  });

  // Another tab signed out: the refresh token is already revoked on the
  // server, but this tab's access token would work for up to 15 minutes.
  const unsubscribeElsewhere = onSignOutElsewhere(() => {
    if (useAuthStore.getState().user === null) return;
    forgetLocalSession();
    sendToLogin(router, 'elsewhere');
  });

  return () => {
    unsubscribeAuth();
    unsubscribeExpired();
    unsubscribeElsewhere();
  };
}
