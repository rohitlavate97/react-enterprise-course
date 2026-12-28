import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { getPaymentSession } from '@/mock/payment-provider';
import { completePayment } from './actions';

export const metadata: Metadata = { title: 'SimPay – simulated payment', robots: { index: false } };
export const instant = false;

/**
 * The SIMULATED provider's hosted payment page. With a real provider this
 * page is on the provider's domain (and the card form is theirs), which is
 * why the shop never handles card numbers. It exists only in mock mode.
 */
export default async function SimPayPage({ params }: PageProps<'/sim-pay/[sessionId]'>) {
  await connection();
  if (process.env['EKART_API_URL']) notFound();
  const { sessionId } = await params;
  const session = getPaymentSession(sessionId);
  if (!session) notFound();
  const amount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(
    Number(session.amount),
  );
  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 rounded-card border-2 border-dashed border-line-strong bg-surface p-6">
      <p className="rounded-control bg-surface-muted p-2 text-center text-xs font-semibold uppercase tracking-wide">
        Simulated payment provider – no money moves
      </p>
      <h1 className="text-2xl font-bold">SimPay</h1>
      <p>
        Pay <strong>{amount}</strong> to My-Ekart for order {session.orderNumber}.
      </p>
      {session.status === 'open' ? (
        <form action={completePayment} className="flex flex-col gap-2">
          <input type="hidden" name="sessionId" value={session.id} />
          <button
            type="submit"
            name="outcome"
            value="succeeded"
            className="min-h-11 rounded-control bg-brand font-semibold text-brand-fg"
          >
            Pay {amount}
          </button>
          <button
            type="submit"
            name="outcome"
            value="failed"
            className="min-h-11 rounded-control border border-line-strong font-medium"
          >
            Decline payment
          </button>
        </form>
      ) : (
        <p role="status">This payment session is already {session.status}.</p>
      )}
    </div>
  );
}
