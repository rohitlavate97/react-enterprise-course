import { describe, expect, it } from 'vitest';
import { buildCsp, createNonce, needsStrictCsp } from '@/shared/security/csp';

describe('Content-Security-Policy', () => {
  it('uses a nonce and strict-dynamic, and no unsafe-inline, on strict routes', () => {
    const csp = buildCsp({ nonce: 'abc123' });
    expect(csp).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(csp).not.toContain("script-src 'self' 'unsafe-inline'");
  });

  it('keeps every other directive strict on standard routes', () => {
    const csp = buildCsp({});
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    for (const directive of [
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ]) {
      expect(csp).toContain(directive);
    }
  });

  it('allows eval only in development', () => {
    expect(buildCsp({ isDev: true })).toContain("'unsafe-eval'");
    expect(buildCsp({})).not.toContain("'unsafe-eval'");
  });

  it('chooses strict routes by path, including sub-paths', () => {
    expect(needsStrictCsp('/account')).toBe(true);
    expect(needsStrictCsp('/account/orders')).toBe(true);
    expect(needsStrictCsp('/cart')).toBe(true);
    expect(needsStrictCsp('/cartoons')).toBe(false);
    expect(needsStrictCsp('/products/clean-react')).toBe(false);
  });

  it('creates a fresh, unguessable nonce each time', () => {
    const nonces = new Set(Array.from({ length: 100 }, createNonce));
    expect(nonces.size).toBe(100);
    expect(createNonce()).toMatch(/^[A-Za-z0-9+/]{22}==$/);
  });

  it('lets forms hand over to the payment provider when one is configured', () => {
    expect(buildCsp({ formActionOrigins: ['https://pay.example'] })).toContain(
      "form-action 'self' https://pay.example;",
    );
    expect(buildCsp({})).toContain("form-action 'self';");
  });
});
