import { isAxiosError, isCancel } from 'axios';
import { ZodError, type z } from 'zod';
import { problemSchema } from '@/api/schemas';

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'canceled' | 'invalid-response';

/**
 * Every failure of the API layer becomes one of these, so components never
 * look at raw HTTP responses, Axios internals or Zod issues.
 */
export class ApiError extends Error {
  override name = 'ApiError';
  readonly kind: ApiErrorKind;
  /** HTTP status, or 0 when no response arrived. */
  readonly status: number;
  /** Field-level problems from a 422 response, keyed by field name. */
  readonly fieldErrors: Readonly<Record<string, string>>;
  /** Correlates with server logs; show it in error messages for support. */
  readonly traceId: string | undefined;

  constructor(
    kind: ApiErrorKind,
    message: string,
    options: {
      status?: number;
      fieldErrors?: Record<string, string>;
      traceId?: string | undefined;
      cause?: unknown;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.kind = kind;
    this.status = options.status ?? 0;
    this.fieldErrors = options.fieldErrors ?? {};
    this.traceId = options.traceId;
  }
}

const FALLBACK_MESSAGES: Record<number, string> = {
  400: 'The request was not valid.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do that.',
  404: 'That item could not be found.',
  409: 'That change conflicts with the current state.',
  429: 'Too many requests. Please wait a moment and try again.',
};

/** Normalises anything thrown by Axios or response validation. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof ZodError) {
    return new ApiError('invalid-response', 'The server sent data in an unexpected format.', {
      cause: error,
    });
  }
  if (isCancel(error))
    return new ApiError('canceled', 'The request was cancelled.', { cause: error });
  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError('timeout', 'The server took too long to respond.', { cause: error });
    }
    const response = error.response;
    if (!response) {
      return new ApiError('network', 'Could not reach the server. Check your connection.', {
        cause: error,
      });
    }
    // RFC 9457 Problem Details when the server sent them; a sensible default otherwise
    // (proxies and gateways often answer with HTML).
    const parsed = problemSchema.safeParse(response.data);
    const fallback =
      FALLBACK_MESSAGES[response.status] ??
      (response.status >= 500
        ? 'The server had a problem. Please try again.'
        : 'The request failed.');
    const fieldErrors = Object.fromEntries(
      (parsed.success ? (parsed.data.errors ?? []) : []).map((item) => [item.field, item.message]),
    );
    return new ApiError(
      'http',
      parsed.success ? (parsed.data.detail ?? parsed.data.title) : fallback,
      {
        status: response.status,
        fieldErrors,
        traceId: parsed.success ? parsed.data.traceId : undefined,
        cause: error,
      },
    );
  }
  return new ApiError('network', 'An unexpected error occurred.', { cause: error });
}

/**
 * Validates a response body; a mismatch becomes an ApiError like any other
 * failure (validation runs after the Axios interceptors, so it needs its own
 * conversion).
 */
export function parseResponse<Schema extends z.ZodType>(
  schema: Schema,
  data: unknown,
): z.output<Schema> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ApiError('invalid-response', 'The server sent data in an unexpected format.', {
      cause: result.error,
    });
  }
  return result.data;
}
