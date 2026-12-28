/**
 * The only file that imports the Sentry SDK, loaded with import() from
 * monitoring.ts. Named re-exports let the bundler drop the parts of the SDK
 * this app does not use (replay, feedback, profiling); a dynamic import of
 * '@sentry/react' itself would pull in the whole package.
 */
export { captureException, init, setTag, setUser, withScope } from '@sentry/react';
