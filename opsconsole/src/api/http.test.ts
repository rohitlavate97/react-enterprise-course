import { http as mockHttp, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { getMe, getUser, listUsers, login, updateUserStatus } from '@/api/endpoints';
import { ApiError } from '@/api/errors';
import { authHttp, onSessionExpired } from '@/api/http';
import { clearAccessToken, getAccessToken, setAccessToken } from '@/api/tokenStore';
import { expireAllAccessTokens, resetAuth } from '@/mocks/auth';
import { DEMO_PASSWORD, SEED } from '@/mocks/data';
import { server } from '@/mocks/node';

const LIST = { page: 0, size: 10, sort: 'fullName,asc', q: '', role: '', status: '' };

async function signInAs(email = 'priya.nair@opsconsole.dev') {
  const response = await login(email, DEMO_PASSWORD);
  setAccessToken(response.accessToken, response.expiresIn);
  return response;
}

/** Counts refresh calls without changing their behaviour (returning nothing falls through). */
function countRefreshes() {
  const counter = { calls: 0 };
  server.use(
    mockHttp.post('/api/v1/auth/refresh', () => {
      counter.calls += 1;
    }),
  );
  return counter;
}

describe('access token and silent refresh', () => {
  it('does not refresh, or report an expiry, for a request sent without a token', async () => {
    const refreshes = countRefreshes();
    const expired = vi.fn();
    const unsubscribe = onSessionExpired(expired);
    clearAccessToken(); // signed out (here or in another tab)

    await expect(getMe()).rejects.toMatchObject({ status: 401 });

    expect(refreshes.calls).toBe(0);
    expect(expired).not.toHaveBeenCalled();
    unsubscribe();
  });

  it('sends the access token as a Bearer header', async () => {
    await signInAs();
    expect((await getMe()).fullName).toBe('Priya Nair');
  });

  it('refreshes an expired token once and replays the request', async () => {
    await signInAs();
    const before = getAccessToken();
    const refreshes = countRefreshes();
    expireAllAccessTokens();

    const me = await getMe();

    expect(me.fullName).toBe('Priya Nair');
    expect(refreshes.calls).toBe(1);
    expect(getAccessToken()).not.toBe(before);
  });

  it('shares one refresh between concurrent requests (the queue)', async () => {
    await signInAs();
    const refreshes = countRefreshes();
    expireAllAccessTokens();

    const results = await Promise.all([getMe(), listUsers(LIST), getUser(SEED.arjun)]);

    expect(results[2].fullName).toBe('Arjun Mehta');
    // With rotating refresh tokens, a second refresh would fail and sign the user out.
    expect(refreshes.calls).toBe(1);
  });

  it('reports an expired session when the refresh itself fails', async () => {
    await signInAs();
    const expired = vi.fn();
    const unsubscribe = onSessionExpired(expired);
    resetAuth(); // the server forgets every token: as if the refresh cookie was revoked

    await expect(getMe()).rejects.toMatchObject({ status: 401 });
    expect(expired).toHaveBeenCalledTimes(1);
    expect(getAccessToken()).toBeNull();
    unsubscribe();
  });

  it('rejects a refresh without the CSRF header', async () => {
    await signInAs();
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; Path=/'; // no cookie → Axios sends no header
    await expect(authHttp.post('/auth/refresh')).rejects.toMatchObject({
      status: 403,
      message: 'Missing or invalid X-XSRF-TOKEN header.',
    });
  });

  it('never exposes the refresh token to page scripts', async () => {
    await signInAs();
    expect(document.cookie).toContain('XSRF-TOKEN=');
    expect(document.cookie).not.toContain('refresh_token');
  });
});

describe('error normalisation', () => {
  it('turns RFC 9457 field errors into fieldErrors', async () => {
    await signInAs();
    // @ts-expect-error – deliberately invalid, to provoke the server's 422
    const error: unknown = await updateUserStatus(SEED.arjun, 'RETIRED').catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      kind: 'http',
      status: 422,
      fieldErrors: { status: 'Status must be ACTIVE or SUSPENDED.' },
    });
    expect((error as ApiError).traceId).toMatch(/^[\w-]{16}$/);
  });

  it('uses the server detail for business-rule conflicts', async () => {
    await signInAs();
    await expect(updateUserStatus(SEED.priya, 'SUSPENDED')).rejects.toMatchObject({
      status: 409,
      message: 'Administrators cannot be suspended.',
    });
  });

  it('falls back to a friendly message when a proxy answers with HTML', async () => {
    await signInAs();
    server.use(
      mockHttp.get(
        '/api/v1/auth/me',
        () =>
          new HttpResponse('<html><body>502 Bad Gateway</body></html>', {
            status: 502,
            headers: { 'Content-Type': 'text/html' },
          }),
      ),
    );
    await expect(getMe()).rejects.toMatchObject({
      status: 502,
      message: 'The server had a problem. Please try again.',
    });
  });

  it('reports network failures without a status', async () => {
    server.use(mockHttp.get('/api/v1/auth/me', () => HttpResponse.error()));
    await expect(getMe()).rejects.toMatchObject({ kind: 'network', status: 0 });
  });

  it('rejects responses that do not match the contract', async () => {
    await signInAs();
    server.use(
      mockHttp.get('/api/v1/users/:id', () =>
        HttpResponse.json({ id: 'not-a-uuid', fullName: 42 }),
      ),
    );
    await expect(getUser(SEED.arjun)).rejects.toMatchObject({ kind: 'invalid-response' });
  });

  it('is enforced by the server even when the UI is bypassed', async () => {
    await signInAs('fatima.shaikh@opsconsole.dev'); // viewer
    await expect(updateUserStatus(SEED.arjun, 'SUSPENDED')).rejects.toMatchObject({ status: 403 });
    // No access token AND no valid refresh cookie: the server answers 401.
    // (With a valid cookie, the client would correctly refresh instead.)
    resetAuth();
    clearAccessToken();
    await expect(listUsers(LIST)).rejects.toMatchObject({ status: 401 });
  });
});
