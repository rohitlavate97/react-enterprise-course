import { useSyncExternalStore } from 'react';
import type { Principal } from './permissions';

/**
 * The signed-in user and access token, in memory only. Nothing goes to
 * localStorage or sessionStorage, where any injected script could read it;
 * a reload means signing in again. (With a real backend, a refresh token in
 * an httpOnly cookie restores the session silently, as in OpsConsole.)
 */
interface Session {
  user: Principal;
  accessToken: string;
}

let current: Session | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export const session = {
  get: () => current,
  token: () => current?.accessToken,
  start: (next: Session) => {
    current = next;
    emit();
  },
  end: () => {
    current = null;
    emit();
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useSession(): Session | null {
  return useSyncExternalStore(session.subscribe, session.get, session.get);
}

export function useCurrentUser(): Principal | null {
  return useSession()?.user ?? null;
}
