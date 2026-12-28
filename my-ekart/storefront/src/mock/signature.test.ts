import { describe, expect, it } from 'vitest';
import { sign, verify } from './signature';

const SECRET = 'whsec_test';
const BODY = '{"id":"evt_1","type":"payment.succeeded"}';
const NOW = Date.UTC(2026, 11, 28, 9, 0, 0);

describe('webhook signatures', () => {
  it('accepts a body signed with the shared secret', () => {
    expect(verify(BODY, sign(BODY, SECRET, NOW), SECRET, NOW)).toEqual({ ok: true });
  });

  it('refuses a changed body, a wrong secret, or a missing or malformed header', () => {
    const header = sign(BODY, SECRET, NOW);
    expect(verify(BODY.replace('succeeded', 'failed'), header, SECRET, NOW)).toEqual({
      ok: false,
      reason: 'mismatch',
    });
    expect(verify(BODY, header, 'whsec_other', NOW)).toEqual({ ok: false, reason: 'mismatch' });
    expect(verify(BODY, null, SECRET, NOW)).toEqual({ ok: false, reason: 'missing' });
    expect(verify(BODY, 't=abc,v1=zz', SECRET, NOW)).toEqual({ ok: false, reason: 'malformed' });
  });

  it('refuses a replay older than five minutes', () => {
    const header = sign(BODY, SECRET, NOW);
    expect(verify(BODY, header, SECRET, NOW + 299_000).ok).toBe(true);
    expect(verify(BODY, header, SECRET, NOW + 301_000)).toEqual({ ok: false, reason: 'expired' });
  });

  it('matches the Spring Boot backend byte for byte', () => {
    // The same vector is asserted in the backend's WebhookSignatureTest.java.
    expect(sign(BODY, SECRET, NOW)).toBe(
      't=1798448400,v1=1d06eaa754a9c2a66413a05b77ff5d5858522874d85085dabbbcc797cd4a772f',
    );
  });
});
