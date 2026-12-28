import { connection } from 'next/server';

/**
 * Liveness check for Docker, Kubernetes and load balancers: "is this process
 * able to answer?" It deliberately does not call the backend; a backend
 * outage should not make the orchestrator restart healthy storefronts.
 */
export async function GET(): Promise<Response> {
  await connection();
  return Response.json(
    { status: 'ok', service: 'my-ekart-storefront', version: process.env['APP_VERSION'] ?? 'dev' },
    { headers: { 'cache-control': 'no-store' } },
  );
}
