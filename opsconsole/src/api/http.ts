import axios, { type InternalAxiosRequestConfig } from 'axios';
import { parseResponse, toApiError } from '@/api/errors';
import { tokenResponseSchema } from '@/api/schemas';
import { clearAccessToken, getAccessToken, setAccessToken } from '@/api/tokenStore';

const BASE_CONFIG = {
  baseURL: '/api/v1',
  timeout: 15_000,
  // Send cookies (the refresh token) with requests to our API.
  withCredentials: true,
  // Copy the XSRF-TOKEN cookie into the X-XSRF-TOKEN header (Spring Security's names).
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  withXSRFToken: true,
} as const;

/** Auth endpoints: no 401 interceptor here, or a failed refresh would refresh forever. */
export const authHttp = axios.create(BASE_CONFIG);

/** Everything else: Bearer token added, expired tokens refreshed transparently. */
export const http = axios.create(BASE_CONFIG);

// ---- Session-expiry notifications (the app redirects to /login) -------------
type Listener = () => void;
const sessionExpiredListeners = new Set<Listener>();

export function onSessionExpired(listener: Listener): () => void {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
}

// ---- Single-flight refresh ---------------------------------------------------
let refreshInFlight: Promise<string> | null = null;

/**
 * Exchanges the refresh cookie for a new access token. Concurrent callers share
 * ONE request: the promise is the queue. Without this, five requests failing
 * with 401 at once would send five refreshes, and with rotating refresh tokens
 * four of them would fail and sign the user out.
 */
export function refreshAccessToken(): Promise<string> {
  refreshInFlight ??= authHttp
    .post('/auth/refresh')
    .then((response) => {
      const tokens = parseResponse(tokenResponseSchema, response.data);
      setAccessToken(tokens.accessToken, tokens.expiresIn);
      return tokens.accessToken;
    })
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

// ---- Interceptors --------------------------------------------------------------
http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

http.interceptors.response.use(undefined, async (error: unknown) => {
  const config = axios.isAxiosError(error)
    ? (error.config as RetriableConfig | undefined)
    : undefined;
  // Only a request that carried a token can find it expired. A 401 for a
  // request sent WITHOUT one (e.g. a refetch right after signing out, here or
  // in another tab) means "not signed in": refreshing would fail and be
  // misreported as an expired session (Phase 12 finding).
  const hadToken = config?.headers.has('Authorization') === true;
  const isExpired = axios.isAxiosError(error) && error.response?.status === 401 && hadToken;
  if (!isExpired || config._retried) throw toApiError(error);

  config._retried = true; // replay at most once
  let token: string;
  try {
    token = await refreshAccessToken();
  } catch (refreshError) {
    // The refresh itself failed: the session is over. (Checked here, around the
    // refresh call alone: by now authHttp's interceptor has already turned the
    // Axios error into an ApiError, so inspecting it for Axios details fails.)
    clearAccessToken();
    sessionExpiredListeners.forEach((listener) => {
      listener();
    });
    throw toApiError(refreshError);
  }
  config.headers.set('Authorization', `Bearer ${token}`);
  return http.request(config); // a failure here is normalised by this interceptor (_retried)
});

authHttp.interceptors.response.use(undefined, (error: unknown) => {
  throw toApiError(error);
});
