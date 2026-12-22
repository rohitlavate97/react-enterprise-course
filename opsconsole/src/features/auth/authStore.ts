import { create } from 'zustand';
import type { CurrentUser } from '@/features/users/user';

export type SessionStatus = 'unknown' | 'signedIn' | 'signedOut';

interface AuthState {
  user: CurrentUser | null;
  status: SessionStatus;
}

/**
 * The signed-in user. A Zustand store, not React state, because middleware,
 * loaders and actions read it outside components (useAuthStore.getState()),
 * while components can subscribe to it like any hook. NOT persisted: the
 * session is restored from the httpOnly refresh cookie (Phase 10), and the
 * user's details are never written to storage.
 *
 * State changes go through the functions in session.ts ("actions outside
 * the store"): signing in and out also involves tokens and the server.
 */
export const useAuthStore = create<AuthState>()(() => ({ user: null, status: 'unknown' }));
