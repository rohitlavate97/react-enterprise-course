import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Webhook signatures, in the scheme most payment providers use (Stripe,
 * Razorpay and Adyen differ only in details): HMAC-SHA256 over
 * "<timestamp>.<raw body>" with a secret shared by provider and backend,
 * sent as `ekart-signature: t=<unix seconds>,v1=<hex>`.
 *
 * The timestamp is signed too, so an attacker who captured one webhook
 * cannot replay it later: it is refused once it is older than the tolerance.
 */
export const SIGNATURE_HEADER = 'ekart-signature';
const TOLERANCE_SECONDS = 300;

export function webhookSecret(): string {
  // A fixed value is fine for the simulation; a real secret comes from the provider's dashboard.
  return process.env['PAYMENT_WEBHOOK_SECRET'] ?? 'whsec_simulated_not_for_production';
}

export function sign(rawBody: string, secret: string, now = Date.now()): string {
  const t = Math.floor(now / 1000);
  const v1 = createHmac('sha256', secret)
    .update(`${String(t)}.${rawBody}`)
    .digest('hex');
  return `t=${String(t)},v1=${v1}`;
}

export type SignatureCheck =
  { ok: true } | { ok: false; reason: 'missing' | 'malformed' | 'expired' | 'mismatch' };

export function verify(
  rawBody: string,
  header: string | null,
  secret: string,
  now = Date.now(),
): SignatureCheck {
  if (!header) return { ok: false, reason: 'missing' };
  const parts = Object.fromEntries(
    header.split(',').map((part) => part.split('=', 2) as [string, string]),
  );
  const t = Number(parts['t']);
  const v1 = parts['v1'];
  if (!Number.isInteger(t) || !v1 || !/^[0-9a-f]{64}$/.test(v1))
    return { ok: false, reason: 'malformed' };
  if (Math.abs(now / 1000 - t) > TOLERANCE_SECONDS) return { ok: false, reason: 'expired' };
  const expected = createHmac('sha256', secret)
    .update(`${String(t)}.${rawBody}`)
    .digest();
  // Constant-time comparison: a byte-by-byte compare leaks how much matched.
  return timingSafeEqual(expected, Buffer.from(v1, 'hex'))
    ? { ok: true }
    : { ok: false, reason: 'mismatch' };
}
