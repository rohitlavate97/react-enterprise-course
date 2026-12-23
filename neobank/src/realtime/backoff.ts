/**
 * "Full jitter" exponential backoff: a random delay between 0 and
 * min(max, base × 2^attempt). The randomness matters: after a server restart,
 * thousands of clients reconnecting on the same schedule would knock it over
 * again (the thundering herd).
 */
export function backoffDelay(
  attempt: number,
  { baseMs = 1000, maxMs = 30_000, random = Math.random } = {},
): number {
  const ceiling = Math.min(maxMs, baseMs * 2 ** attempt);
  return Math.round(random() * ceiling);
}
