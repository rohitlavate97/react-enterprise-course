/**
 * Structured logging: one JSON object per line, which log platforms (Loki,
 * CloudWatch, Datadog, Elastic) parse without configuration. Values under
 * sensitive keys are replaced before anything is written, so a careless
 * `logger.info('login', { email, password })` cannot leak them.
 */
export type Level = 'debug' | 'info' | 'warn' | 'error';

const SENSITIVE = /pass(word)?|token|secret|authorization|cookie|session|email|phone|card/i;

export function redact(value: unknown, depth = 0): unknown {
  if (depth > 5 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => redact(item, depth + 1));
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SENSITIVE.test(key) ? '[redacted]' : redact(item, depth + 1),
    ]),
  );
}

export function createLogger({
  write = (line: string) => {
    // console works in the Node.js and Edge runtimes; process.stdout only in Node.
    // eslint-disable-next-line no-console -- the one place that writes logs
    console.log(line);
  },
  now = () => new Date(),
  service = 'my-ekart-storefront',
  minLevel = (process.env['LOG_LEVEL'] as Level | undefined) ?? 'info',
}: {
  write?: (line: string) => void;
  now?: () => Date;
  service?: string;
  minLevel?: Level;
} = {}) {
  const order: Level[] = ['debug', 'info', 'warn', 'error'];
  const log = (level: Level, message: string, fields: Record<string, unknown> = {}) => {
    if (order.indexOf(level) < order.indexOf(minLevel)) return;
    write(
      JSON.stringify({
        time: now().toISOString(),
        level,
        service,
        message,
        ...(redact(fields) as object),
      }),
    );
  };
  return {
    debug: (message: string, fields?: Record<string, unknown>) => {
      log('debug', message, fields);
    },
    info: (message: string, fields?: Record<string, unknown>) => {
      log('info', message, fields);
    },
    warn: (message: string, fields?: Record<string, unknown>) => {
      log('warn', message, fields);
    },
    error: (message: string, fields?: Record<string, unknown>) => {
      log('error', message, fields);
    },
  };
}

export const logger = createLogger();
