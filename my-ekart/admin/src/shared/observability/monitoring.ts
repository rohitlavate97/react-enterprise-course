import type { BrowserOptions, ErrorEvent } from '@sentry/react';
import type * as SentrySdk from './sentrySdk';

/**
 * The SDK is the largest dependency of this app. It is loaded with a
 * dynamic import, only when a DSN is configured, so local runs, tests and
 * builds without monitoring never download it, and production loads it in
 * parallel with the first render instead of before it.
 */
type SentryModule = typeof SentrySdk;

const SENSITIVE_KEY = /pass(word)?|token|secret|authorization|cookie|email|phone/i;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;

function scrubValue(value: unknown, depth = 0): unknown {
  if (typeof value === 'string') return value.replace(EMAIL, '[email]');
  if (depth > 5 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => scrubValue(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SENSITIVE_KEY.test(key) ? '[redacted]' : scrubValue(item, depth + 1),
    ]),
  );
}

/**
 * Runs on every event before it leaves the browser. Error trackers are
 * third parties: no emails, tokens or request bodies go to them, and the user
 * is identified by an opaque id only. Exported for testing.
 */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  const { user, request, extra, breadcrumbs, exception, message } = event;
  return {
    ...event,
    ...(message !== undefined && { message: message.replace(EMAIL, '[email]') }),
    ...(user && { user: user.id === undefined ? {} : { id: user.id } }),
    ...(request && {
      request: {
        ...(request.url !== undefined && { url: request.url.split('?')[0] }),
        headers: {},
      },
    }),
    ...(extra && { extra: scrubValue(extra) as Record<string, unknown> }),
    ...(breadcrumbs && {
      breadcrumbs: breadcrumbs.map((crumb) => ({
        ...crumb,
        ...(crumb.message !== undefined && { message: crumb.message.replace(EMAIL, '[email]') }),
        ...(crumb.data && { data: scrubValue(crumb.data) as Record<string, unknown> }),
      })),
    }),
    ...(exception && {
      exception: {
        ...exception,
        ...(exception.values && {
          values: exception.values.map((v) => ({
            ...v,
            ...(v.value !== undefined && { value: v.value.replace(EMAIL, '[email]') }),
          })),
        }),
      },
    }),
  };
}

let sentry: SentryModule | null = null;
/** Errors reported while the SDK is still loading; sent once it starts. */
let pending: [unknown, ReportContext][] = [];
const MAX_PENDING = 20;

interface ReportContext {
  feature?: string;
  extra?: Record<string, unknown>;
}

/**
 * Starts Sentry only when a DSN is configured (production builds). Locally
 * and in tests nothing is sent; `transport` lets a test capture the events.
 */
export async function initMonitoring({
  dsn,
  release,
  environment,
  transport,
}: {
  dsn: string | undefined;
  release?: string | undefined;
  environment?: string | undefined;
  transport?: BrowserOptions['transport'];
}): Promise<boolean> {
  if (!dsn) {
    pending = [];
    return false;
  }
  const module = await import('./sentrySdk');
  module.init({
    dsn,
    ...(release && { release }),
    ...(environment && { environment }),
    ...(transport && { transport }),
    // Sentry 11's dataCollection (it replaced sendDefaultPii): collect no
    // user details, cookies, headers, bodies or query strings at all.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    // Errors always; performance traces for 10% of sessions, enough for trends.
    tracesSampleRate: 0.1,
    beforeSend: scrubEvent,
  });
  sentry = module;
  for (const [error, context] of pending) capture(module, error, context);
  pending = [];
  return true;
}

function capture(module: SentryModule, error: unknown, context: ReportContext) {
  module.withScope((scope) => {
    if (context.feature) scope.setTag('feature', context.feature);
    if (context.extra) scope.setExtras(context.extra);
    module.captureException(error);
  });
}

/** Report an error with context. Safe to call whether or not Sentry started. */
export function reportError(error: unknown, context: ReportContext = {}) {
  console.error(error);
  if (sentry) capture(sentry, error, context);
  else if (pending.length < MAX_PENDING) pending.push([error, context]);
}

/** Opaque id and role only: enough to group errors by user, nothing personal. */
export function identifyUser(user: { id: string; role: string } | null) {
  if (!sentry) return;
  sentry.setUser(user ? { id: user.id } : null);
  sentry.setTag('role', user?.role ?? 'signed-out');
}
