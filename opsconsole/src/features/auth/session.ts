import { findUserByEmail, findUserById } from '@/api/mockDb';
import type { User } from '@/features/users/user';

/**
 * DEMO SESSION, replaced by real authentication with JWTs in Phase 10.
 * It lives outside React because route middleware, loaders and actions run
 * outside components; components subscribe with useSession().
 */
export const DEMO_PASSWORD = 'opsconsole';
const STORAGE_KEY = 'opsconsole:session';

type Listener = () => void;
const listeners = new Set<Listener>();

function readStoredUser(): User | null {
  try {
    const id = window.sessionStorage.getItem(STORAGE_KEY);
    return id === null ? null : findUserById(id);
  } catch {
    return null;
  }
}

let currentUser: User | null = readStoredUser();

function setCurrentUser(user: User | null): void {
  currentUser = user;
  try {
    if (user) window.sessionStorage.setItem(STORAGE_KEY, user.id);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: the session lasts until reload.
  }
  listeners.forEach((listener) => {
    listener();
  });
}

export function getCurrentUser(): User | null {
  return currentUser;
}

export function subscribeToSession(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export type SignInResult = { ok: true; user: User } | { ok: false; error: string };

export function signIn(email: string, password: string): SignInResult {
  const user = findUserByEmail(email);
  // One message for every failure: never reveal which e-mails have accounts.
  if (!user || password !== DEMO_PASSWORD || user.status !== 'ACTIVE') {
    return {
      ok: false,
      error: 'The e-mail or password is incorrect, or the account is suspended.',
    };
  }
  setCurrentUser(user);
  return { ok: true, user };
}

export function signOut(): void {
  setCurrentUser(null);
}

/** Tests sign in directly as a seed user. */
export function setSessionForTesting(user: User | null): void {
  setCurrentUser(user);
}
