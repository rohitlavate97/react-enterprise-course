import 'server-only';
import { handleMock } from './backend';
import { SIGNATURE_HEADER } from './signature';

/**
 * The simulated provider "sending" its webhook to the mock backend. A real
 * provider POSTs to the backend's public webhook URL over HTTPS, retries
 * with backoff until it gets a 2xx, and may deliver the same event twice.
 */
export async function deliverWebhook(rawBody: string, signature: string) {
  return handleMock({
    method: 'POST',
    path: '/payments/webhook',
    query: new URLSearchParams(),
    headers: new Headers({ [SIGNATURE_HEADER]: signature, 'content-type': 'application/json' }),
    body: rawBody,
  });
}
