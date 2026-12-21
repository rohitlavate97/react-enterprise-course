import { describe, expect, it } from 'vitest';
import { ConfigError, loadConfig, type RawEnv } from '@/config/env';

const VALID_ENV: RawEnv = {
  VITE_APP_NAME: 'PeopleDesk',
  VITE_APP_ENV: 'uat',
  VITE_API_BASE_URL: 'https://uat.peopledesk.dev/api/v1/',
};

describe('loadConfig', () => {
  it('returns a typed, frozen config for a valid environment', () => {
    const config = loadConfig(VALID_ENV, '1.2.3');

    expect(config).toEqual({
      appName: 'PeopleDesk',
      environment: 'uat',
      apiBaseUrl: 'https://uat.peopledesk.dev/api/v1', // trailing slash removed
      version: '1.2.3',
    });
    expect(Object.isFrozen(config)).toBe(true);
  });

  it('accepts a same-origin path as the API base URL', () => {
    const config = loadConfig({ ...VALID_ENV, VITE_API_BASE_URL: '/api/v1' }, '1.0.0');
    expect(config.apiBaseUrl).toBe('/api/v1');
  });

  it('names the missing variable in the error', () => {
    const env = { ...VALID_ENV, VITE_APP_NAME: '   ' };
    expect(() => loadConfig(env, '1.0.0')).toThrow(ConfigError);
    expect(() => loadConfig(env, '1.0.0')).toThrow(/VITE_APP_NAME/);
  });

  it('rejects an unknown environment name', () => {
    expect(() => loadConfig({ ...VALID_ENV, VITE_APP_ENV: 'staging' }, '1.0.0')).toThrow(
      'VITE_APP_ENV must be one of development, uat, production. Received "staging".',
    );
  });

  it('rejects an API base URL that is neither absolute nor a path', () => {
    expect(() =>
      loadConfig({ ...VALID_ENV, VITE_API_BASE_URL: 'api.peopledesk.dev' }, '1.0.0'),
    ).toThrow(/VITE_API_BASE_URL must be an http\(s\) URL/);
  });
});
