import { logger } from '@/shared/observability/logger';

/**
 * Browsers POST CSP violations here (report-uri). A spike means an injection
 * attempt, a broken deployment or a new third-party script: all worth knowing.
 * Reports come from anyone, so they are size-limited and only logged.
 */
export async function POST(request: Request): Promise<Response> {
  const text = (await request.text()).slice(0, 8_000);
  let report: unknown;
  try {
    report = (JSON.parse(text) as { 'csp-report'?: unknown })['csp-report'] ?? JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const r = report as Record<string, unknown>;
  logger.warn('csp.violation', {
    directive: r['violated-directive'] ?? r['effectiveDirective'],
    blocked: r['blocked-uri'] ?? r['blockedURL'],
    page: r['document-uri'] ?? r['documentURL'],
  });
  return new Response(null, { status: 204 });
}
