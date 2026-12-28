import { describe, expect, it } from 'vitest';
import { can, canAll, type Principal } from './permissions';

const editor: Principal = {
  id: 'x',
  name: 'X',
  role: 'CATALOG_EDITOR',
  permissions: ['product:read', 'product:write'],
};

describe('permissions', () => {
  it('checks single and combined permissions', () => {
    expect(can(editor, 'product:write')).toBe(true);
    expect(can(editor, 'product:price')).toBe(false);
    expect(canAll(editor, ['product:read', 'product:write'])).toBe(true);
    expect(canAll(editor, ['product:read', 'order:read'])).toBe(false);
  });
  it('denies everything when signed out', () => {
    expect(can(null, 'product:read')).toBe(false);
  });
});
