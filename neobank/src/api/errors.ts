import { z } from 'zod';

const problemSchema = z.object({
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  traceId: z.string().optional(),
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

  constructor(
    kind: ApiErrorKind,
    message: string,
    status = 0,
    traceId?: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.kind = kind;
    this.status = status;
    this.traceId = traceId;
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
