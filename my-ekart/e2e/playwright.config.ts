import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const CI = Boolean(process.env['CI']);

/**
 * End-to-end tests for the My-Ekart storefront: a real production build,
 * a real browser, the in-process mock backend. Run from my-ekart/e2e.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: CI, // a stray test.only must not silently skip the suite in CI
  retries: CI ? 2 : 0,
  workers: CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: CI
    ? [['github'], ['html', { open: 'never' }], ['list']]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    trace: 'on-first-retry', // a full trace of any test that failed once
    screenshot: 'only-on-failure',
    // Video needs Playwright's ffmpeg, installed with the browsers in CI.
    video: CI ? 'retain-on-failure' : 'off',
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    // Locally, an installed Chrome can be used instead of Playwright's download.
    ...(process.env['CHROME_PATH'] && {
      launchOptions: { executablePath: process.env['CHROME_PATH'] },
    }),
  },
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/, use: { ...devices['Desktop Chrome'] } },
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
      dependencies: ['setup'],
      grep: /@smoke/, // the critical journeys only, on a phone-sized screen
    },
  ],
  webServer: {
    // CI builds the storefront in an earlier step; locally, build first.
    command: CI
      ? `npm run start -- --port ${String(PORT)}`
      : `npm run build && npm run start -- --port ${String(PORT)}`,
    cwd: '../storefront',
    url: `http://localhost:${String(PORT)}`,
    reuseExistingServer: !CI,
    timeout: 180_000,
    env: {
      SESSION_SECRET: 'ZTJlLW9ubHktc2Vzc2lvbi1zZWNyZXQtbm90LWZvci1wcm9kdWN0aW9uIQ==',
      MOCK_LATENCY_MS: '50',
      NEXT_TELEMETRY_DISABLED: '1',
    },
  },
});
