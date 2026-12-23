import { z } from 'zod';

const problemSchema = z.object({
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  traceId: z.string().optional(),
  code: z.string().optional(),
});

export type ApiErrorKind = 'http' | 'network' | 'invalid-response';

/** One error type for the whole API layer, as in OpsConsole (Phase 10). */
export class ApiError extends Error {
  override name = 'ApiError';
  // Declared fields, not constructor parameter properties: those generate
  // code, which erasableSyntaxOnly forbids (type-stripping runtimes such as
  // Node's cannot run them).
  readonly kind: ApiErrorKind;
  readonly status: number;
  readonly traceId: string | undefined;
  /** Machine-readable business error from Problem.code, e.g. "INSUFFICIENT_FUNDS". */
  readonly code: string | undefined;

  constructor(
    kind: ApiErrorKind,
    message: string,
    status = 0,
    traceId?: string,
    options?: ErrorOptions & { code?: string | undefined },
  ) {
    super(message, options);
    this.kind = kind;
    this.status = status;
    this.traceId = traceId;
    this.code = options?.code;
  }
}

export function apiErrorFromResponse(response: Response, body: unknown): ApiError {
  const problem = problemSchema.safeParse(body);
  return problem.success
    ? new ApiError(
        'http',
        problem.data.detail ?? problem.data.title,
        response.status,
        problem.data.traceId,
        { code: problem.data.code },
      )
    : new ApiError('http', `The request failed (${String(response.status)}).`, response.status);
}

/** Validates a response body; schema failures become ApiError, never raw ZodErrors. */
export function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(
      'invalid-response',
      'The server sent data in an unexpected format.',
      0,
      undefined,
      {
        cause: result.error,
      },
    );
  }
  return result.data;
}

/** Awaits an openapi-fetch call; network failures and non-2xx responses become ApiError. */
export async function send<T>(request: Promise<{ data?: T; error?: unknown; response: Response }>) {
  let result: Awaited<typeof request>;
  try {
    result = await request;
  } catch (cause) {
    throw new ApiError('network', 'Could not reach NeoBank. Check your connection.', 0, undefined, {
      cause,
    });
  }
  if (!result.response.ok) throw apiErrorFromResponse(result.response, result.error);
  return result.data;
}
