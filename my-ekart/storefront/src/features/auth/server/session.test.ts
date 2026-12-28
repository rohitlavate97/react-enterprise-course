import { describe, expect, it } from 'vitest';
import {
  decryptSession,
  encryptSession,
  type SessionPayload,
} from '@/features/auth/server/session';

const payload: SessionPayload = {
  userId: '3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e01',
  fullName: 'Rohit Patil',
  email: 'rohit@example.com',
  accessToken: 'backend-token',
};
const inAnHour = () => new Date(Date.now() + 3_600_000);

describe('session cookie', () => {
  it('round-trips and hides its contents', async () => {
    const token = await encryptSession(payload, inAnHour());
    expect(token.split('.')).toHaveLength(5); // a JWE, not a readable JWS
    expect(token).not.toContain('backend-token');
    expect(Buffer.from(token.split('.')[0] ?? '', 'base64url').toString()).toContain('A256GCM');
    await expect(decryptSession(token)).resolves.toEqual(payload);
  });

  it('rejects tampered, expired and missing sessions', async () => {
    const token = await encryptSession(payload, inAnHour());
    const parts = token.split('.');
    parts[3] = `${(parts[3] ?? '').slice(0, -2)}AA`;
    await expect(decryptSession(parts.join('.'))).resolves.toBeNull();
    await expect(
      decryptSession(await encryptSession(payload, new Date(Date.now() - 1000))),
    ).resolves.toBeNull();
    await expect(decryptSession(undefined)).resolves.toBeNull();
    await expect(decryptSession('not-a-token')).resolves.toBeNull();
  });
});
