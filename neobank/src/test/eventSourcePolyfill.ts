import { EventSource } from 'eventsource';

/**
 * Neither jsdom nor Node 22 has EventSource. The `eventsource` package
 * implements it on top of fetch, which MSW intercepts, so tests talk to the
 * same sse() handler as the browser. Imported FIRST in setup.ts: MSW checks
 * for EventSource when the sse() handler is created, and imports run in order.
 */
if (!('EventSource' in globalThis)) {
  Object.assign(globalThis, { EventSource });
}
