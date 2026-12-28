/**
 * Where to go after signing in, taken from ?next=. Only paths on this site
 * are allowed: "//evil.example" and "/\evil.example" are protocol-relative
 * URLs that browsers send to another host (an open redirect, used in phishing).
 */
export function safeNextPath(value: unknown, fallback = '/account'): string {
  if (typeof value !== 'string' || value.length > 512) return fallback;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  if (/[\u0000-\u001f]/.test(value)) return fallback;
  return value;
}
