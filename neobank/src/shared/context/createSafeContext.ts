import { createContext, use, type Context } from 'react';

/**
 * A context whose hook can never return "no provider": it throws a message
 * naming the missing provider instead of handing back undefined. Returns a
 * typed [Provider, hook] pair, so callers never write the context type twice.
 */
export function createSafeContext<T>(name: string): readonly [Context<T | undefined>, () => T] {
  const SafeContext = createContext<T | undefined>(undefined);
  SafeContext.displayName = name;

  function useSafeContext(): T {
    const value = use(SafeContext);
    if (value === undefined) {
      throw new Error(`use${name} must be used inside <${name}Provider>`);
    }
    return value;
  }

  return [SafeContext, useSafeContext] as const;
}
