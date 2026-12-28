import type { z } from 'zod';
import { session } from '@/shared/auth/session';
import { problemDto, type Problem } from './contract';

export class ApiError extends Error {
  readonly status: number;
  readonly problem: Problem;
  constructor(status: number, problem: Problem) {
    super(problem.detail ?? problem.title);
    this.status = status;
    this.problem = problem;
    this.name = 'ApiError';
  }
}

export const isForbidden = (error: unknown) => error instanceof ApiError && error.status === 403;

/**
 * The admin's only HTTP client. It adds the access token, validates every
 * response against the contract, and turns Problem Details into ApiError.
 * A 401 means the session is over (expired or revoked): it ends the local
 * session, and the router sends the user to sign in.
 */
export async function http<T extends z.ZodType>(
  path: string,
  schema: T,
  init: { method?: 'GET' | 'POST' | 'PATCH'; body?: unknown } = {},
): Promise<z.infer<T>> {
  const token = session.token();
  const response = await fetch(`/api/v1/admin${path}`, {
    method: init.method ?? 'GET',
    headers: {
      accept: 'application/json',
      ...(init.body !== undefined && { 'content-type': 'application/json' }),
      ...(token && { authorization: `Bearer ${token}` }),
    },
    ...(init.body !== undefined && { body: JSON.stringify(init.body) }),
  });
  const json: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401) session.end();
    const parsed = problemDto.safeParse(json);
    throw new ApiError(
      response.status,
      parsed.success ? parsed.data : { title: 'Request failed', status: response.status },
    );
  }
  return schema.parse(json);
}
