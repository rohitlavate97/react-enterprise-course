import 'server-only';
import type { z } from 'zod';
import { handleMock } from '@/server/mock/backend';
import { problemDto, type Problem } from './contract';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly problem: Problem,
  ) {
    super(problem.detail ?? problem.title);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
  body?: unknown;
}

/**
 * The storefront's only door to the backend. Runs on the server (Server
 * Components, Server Actions), so credentials and the backend's address
 * never reach the browser: the Backend-for-Frontend pattern.
 * Every response is validated against the contract.
 */
export async function api<T extends z.ZodType>(
  path: string,
  schema: T,
  { method = 'GET', query = {}, headers = {}, body }: RequestOptions = {},
): Promise<z.infer<T>> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  const base = process.env['EKART_API_URL'];
  let status: number;
  let json: unknown;
  if (base) {
    const search = params.size > 0 ? `?${params.toString()}` : '';
    const response = await fetch(`${base}/api/v1${path}${search}`, {
      method,
      headers: {
        accept: 'application/json',
        ...(body !== undefined && { 'content-type': 'application/json' }),
        ...headers,
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    status = response.status;
    json = await response.json().catch(() => null);
  } else {
    ({ status, body: json } = await handleMock({
      method,
      path,
      query: params,
      headers: new Headers(headers),
      body,
    }));
  }
  if (status >= 400) {
    const parsed = problemDto.safeParse(json);
    throw new ApiError(status, parsed.success ? parsed.data : { title: 'Request failed', status });
  }
  return schema.parse(json);
}
