'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { completePaymentSession } from '@/mock/payment-provider';
import { deliverWebhook } from '@/mock/webhook-delivery';

/** SIMULATED provider: the customer's choice on the hosted page. */
export async function completePayment(formData: FormData) {
  if (process.env['EKART_API_URL'])
    throw new Error('The simulated provider runs only with the mock backend');
  const sessionId = String(formData.get('sessionId') ?? '');
  const outcome = formData.get('outcome') === 'succeeded' ? 'succeeded' : 'failed';
  const result = completePaymentSession(sessionId, outcome);
  if (!result) redirect('/account');
  // The provider notifies the backend first, then sends the customer back.
  await deliverWebhook(result.rawBody, result.signature);
  // The webhook emptied the cart on the server. Without refresh(), the
  // router keeps the layout from before the redirect, and the header still
  // says "Cart 1 item" (found by the end-to-end test).
  refresh();
  redirect(result.returnUrl);
}
