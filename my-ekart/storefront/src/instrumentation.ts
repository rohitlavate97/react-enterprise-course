import type { Instrumentation } from 'next';

/**
 * Next.js calls this for every error caught on the server: rendering,
 * Route Handlers, Server Actions and the proxy. The browser only sees a
 * generic message with a digest; this log line, with the same digest, is
 * how support finds the real error. To use Sentry instead, install
 * @sentry/nextjs and call Sentry.captureRequestError here.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  const { logger } = await import('@/shared/observability/logger');
  logger.error('request.error', {
    message: error instanceof Error ? error.message : String(error),
    digest:
      typeof error === 'object' && error !== null && 'digest' in error
        ? String(error.digest)
        : undefined,
    path: request.path.split('?')[0], // no query strings: they can contain personal data
    method: request.method,
    routePath: context.routePath,
    routeType: context.routeType,
  });
};
