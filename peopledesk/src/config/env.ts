/**
 * Typed, validated application configuration.
 *
 * Raw values come from import.meta.env (the VITE_ variables in .env.* files).
 * We validate them once at start-up so a missing or misspelled variable fails
 * immediately with a clear message, instead of surfacing later as a broken
 * API call in production.
 */

export type AppEnvironment = 'development' | 'uat' | 'production';

const APP_ENVIRONMENTS: readonly AppEnvironment[] = ['development', 'uat', 'production'];

export interface AppConfig {
  readonly appName: string;
  readonly environment: AppEnvironment;
  readonly apiBaseUrl: string;
  readonly version: string;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

/** The subset of import.meta.env that this module reads. */
export type RawEnv = Partial<Record<keyof ImportMetaEnv, string | undefined>>;

function isAppEnvironment(value: string): value is AppEnvironment {
  return (APP_ENVIRONMENTS as readonly string[]).includes(value);
}

function readRequired(env: RawEnv, key: keyof ImportMetaEnv): string {
  const value = env[key]?.trim();
  if (!value) {
    throw new ConfigError(
      `Missing required environment variable ${key}. ` +
        `Copy .env.example to .env.local and set a value.`,
    );
  }
  return value;
}

function readApiBaseUrl(env: RawEnv): string {
  const value = readRequired(env, 'VITE_API_BASE_URL');
  // Accept absolute URLs (http://localhost:8080/api/v1) and same-origin paths (/api/v1)
  const isAbsolute = /^https?:\/\//.test(value);
  const isPath = value.startsWith('/');
  if (!isAbsolute && !isPath) {
    throw new ConfigError(
      `VITE_API_BASE_URL must be an http(s) URL or start with "/". Received "${value}".`,
    );
  }
  return value.replace(/\/+$/, ''); // drop trailing slashes
}

export function loadConfig(env: RawEnv = import.meta.env, version = __APP_VERSION__): AppConfig {
  const environment = readRequired(env, 'VITE_APP_ENV');
  if (!isAppEnvironment(environment)) {
    throw new ConfigError(
      `VITE_APP_ENV must be one of ${APP_ENVIRONMENTS.join(', ')}. Received "${environment}".`,
    );
  }

  return Object.freeze({
    appName: readRequired(env, 'VITE_APP_NAME'),
    environment,
    apiBaseUrl: readApiBaseUrl(env),
    version,
  });
}
