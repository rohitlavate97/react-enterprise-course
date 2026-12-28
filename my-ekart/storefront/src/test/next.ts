/**
 * Test doubles for the Next.js request APIs, so Server Actions, the DAL and
 * Server Components can be tested as plain async functions in Vitest.
 *
 *   vi.mock('next/headers', () => ({ cookies: async () => jar }));
 */
export interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'lax' | 'strict' | 'none';
  path?: string;
  maxAge?: number;
  expires?: Date;
}

export function createCookieJar(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const options = new Map<string, CookieOptions>();
  return {
    get(name: string) {
      const value = values.get(name);
      return value === undefined ? undefined : { name, value };
    },
    set(name: string, value: string, opts: CookieOptions = {}) {
      values.set(name, value);
      options.set(name, opts);
    },
    delete(name: string) {
      values.delete(name);
      options.delete(name);
    },
    /** For assertions. */
    value: (name: string) => values.get(name),
    options: (name: string) => options.get(name),
  };
}
export type CookieJar = ReturnType<typeof createCookieJar>;

/**
 * redirect() and notFound() work by throwing. Next.js marks the error with a
 * digest "NEXT_REDIRECT;<type>;<url>;<status>;" (its documented type), so a
 * test can assert where an action redirects without running a server.
 */
export function redirectTarget(error: unknown): string | undefined {
  const digest = (error as { digest?: unknown } | null)?.digest;
  if (typeof digest !== 'string' || !digest.startsWith('NEXT_REDIRECT;')) return undefined;
  return digest.split(';')[2];
}

export function formData(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}
