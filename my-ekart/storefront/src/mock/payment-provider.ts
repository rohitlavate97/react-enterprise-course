import 'server-only';
import { randomUUID } from 'node:crypto';
import { sign, webhookSecret } from './signature';

/**
 * SIMULATED payment provider. It stands in for a real one (Razorpay,
 * Stripe, PayU…) so the whole flow can run locally:
 *
 *   1. the backend creates a payment session (server to server);
 *   2. the customer is redirected to the provider's hosted page;
 *   3. the provider tells the backend the result with a signed webhook;
 *   4. the customer is redirected back to the shop.
 *
 * No card data ever reaches the shop: that is what keeps a real shop's PCI
 * DSS scope small. Nothing here moves money.
 */
export interface PaymentSession {
  id: string;
  orderId: string;
  orderNumber: string;
  amount: string; // decimal rupees, as on the wire
  currency: 'INR';
  returnUrl: string;
  status: 'open' | 'succeeded' | 'failed';
}

const sessions = new Map<string, PaymentSession>();

export function createPaymentSession(input: Omit<PaymentSession, 'id' | 'status'>) {
  const session: PaymentSession = {
    ...input,
    id: `ps_${randomUUID().replaceAll('-', '')}`,
    status: 'open',
  };
  sessions.set(session.id, session);
  return { sessionId: session.id, redirectUrl: `/sim-pay/${session.id}` };
}

export function getPaymentSession(id: string): PaymentSession | undefined {
  return sessions.get(id);
}

/**
 * The customer pressed Pay or Decline on the hosted page. Returns the signed
 * webhook to deliver and the URL to send the customer back to. A session
 * completes once; a second press returns null.
 */
export function completePaymentSession(id: string, outcome: 'succeeded' | 'failed') {
  const session = sessions.get(id);
  if (!session || session.status !== 'open') return null;
  session.status = outcome;
  const rawBody = JSON.stringify({
    id: `evt_${randomUUID().replaceAll('-', '')}`,
    type: outcome === 'succeeded' ? 'payment.succeeded' : 'payment.failed',
    created: new Date().toISOString(),
    data: {
      sessionId: session.id,
      orderId: session.orderId,
      amount: session.amount,
      currency: session.currency,
    },
  });
  return { rawBody, signature: sign(rawBody, webhookSecret()), returnUrl: session.returnUrl };
}

/** Test helper. */
export function resetPaymentProvider() {
  sessions.clear();
}
