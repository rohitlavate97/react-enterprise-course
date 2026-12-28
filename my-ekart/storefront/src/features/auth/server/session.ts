import 'server-only';
import { EncryptJWT, jwtDecrypt } from 'jose';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'ekart_session';

export interface SessionPayload {
  userId: string;
  fullName: string;
  email: string;
  /** The backend's access token. It stays inside the encrypted cookie. */
  accessToken: string;
}

function key(): Uint8Array {
  const secret = process.env['SESSION_SECRET'];
  if (!secret) throw new Error('SESSION_SECRET is not set (see .env.example)');
  const bytes = Buffer.from(secret, 'base64');
  if (bytes.length < 32)
    throw new Error('SESSION_SECRET must be at least 32 bytes, base64-encoded');
  return new Uint8Array(bytes.subarray(0, 32));
}

/**
 * A stateless session: the payload is ENCRYPTED (JWE, A256GCM), not just
 * signed, because it carries the backend token. The browser stores it in an
 * httpOnly cookie it cannot read; only this server can open it.
 */
export async function encryptSession(payload: SessionPayload, expiresAt: Date): Promise<string> {
  return new EncryptJWT({ ...payload })
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .encrypt(key());
}

/** null for a missing, tampered, expired or malformed session. */
export async function decryptSession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtDecrypt(token, key());
    const { userId, fullName, email, accessToken } = payload;
    if (
      typeof userId !== 'string' ||
      typeof fullName !== 'string' ||
      typeof email !== 'string' ||
      typeof accessToken !== 'string'
    ) {
      return null;
    }
    return { userId, fullName, email, accessToken };
  } catch {
    return null;
  }
}

export async function createSession(payload: SessionPayload, maxAgeSeconds: number) {
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);
  (await cookies()).set(SESSION_COOKIE, await encryptSession(payload, expiresAt), {
    httpOnly: true, // not readable by JavaScript: XSS cannot steal it
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'lax', // not sent on cross-site POSTs: CSRF protection
    path: '/',
    expires: expiresAt,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
