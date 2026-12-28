import { describe, expect, it } from 'vitest';
import { safeNextPath } from '@/features/auth/safe-redirect';

describe('safeNextPath', () => {
  it('allows paths on this site', () => {
    expect(safeNextPath('/account')).toBe('/account');
    expect(safeNextPath('/products?q=tea')).toBe('/products?q=tea');
  });

  it('rejects anything that leaves the site', () => {
    for (const value of [
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
      'javascript:alert(1)',
      '/a\nb',
      undefined,
      42,
    ]) {
      expect(safeNextPath(value)).toBe('/account');
    }
  });
});
