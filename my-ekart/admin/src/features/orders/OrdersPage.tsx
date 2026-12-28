import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Can } from '@/shared/auth/Can';
import { formatPrice } from '@/shared/lib/money';
import { reportError } from '@/shared/observability/monitoring';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { PageHeader } from '@/shared/ui/PageHeader';
import { isRefundable, ordersQuery, useRefund, type AdminOrder } from './api';

const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export function OrdersPage() {
  const orders = useQuery(ordersQuery());
  const refund = useRefund();
  const [confirming, setConfirming] = useState<AdminOrder | null>(null);

  return (
    <>
      <PageHeader title="Orders" />
      {orders.isError && <ErrorMessage error={orders.error} />}
      {refund.isError && <ErrorMessage error={refund.error} />}
      {refund.isSuccess && (
        <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
          Order {refund.data.number} refunded.
        </p>
      )}
      {confirming && (
        <div
          role="alertdialog"
          aria-labelledby="confirm-title"
          className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4"
        >
          <p id="confirm-title" className="font-semibold">
            Refund {formatPrice(confirming.total)} for order {confirming.number}?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => {
                refund.mutate(confirming.id, {
                  onError: (error) => {
                    reportError(error, { feature: 'orders', extra: { orderId: confirming.id } });
                  },
                });
                setConfirming(null);
              }}
              className="min-h-10 rounded-lg bg-red-700 px-4 font-semibold text-white"
            >
              Refund
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(null);
              }}
              className="min-h-10 rounded-lg border border-stone-400 px-4"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      {orders.isPending ? (
        <p role="status">Loading orders…</p>
      ) : (
        <table className="w-full rounded-xl bg-white text-left text-sm">
          <caption className="sr-only">Orders</caption>
          <thead className="text-stone-600">
            <tr>
              <th scope="col" className="p-3">
                Order
              </th>
              <th scope="col" className="p-3">
                Customer
              </th>
              <th scope="col" className="p-3">
                Placed
              </th>
              <th scope="col" className="p-3">
                Status
              </th>
              <th scope="col" className="p-3 text-right">
                Total
              </th>
              <th scope="col" className="p-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.data?.map((order) => (
              <tr key={order.id} className="border-t border-stone-200">
                <td className="p-3 font-medium">{order.number}</td>
                <td className="p-3">{order.customer}</td>
                <td className="p-3">{date.format(new Date(order.placedAt))}</td>
                <td className="p-3">{order.status.toLowerCase()}</td>
                <td className="p-3 text-right">{formatPrice(order.total)}</td>
                <td className="p-3 text-right">
                  <Can permission="order:refund">
                    {isRefundable(order) && (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirming(order);
                        }}
                        aria-label={`Refund order ${order.number}`}
                        className="font-medium text-red-700 underline"
                      >
                        Refund
                      </button>
                    )}
                  </Can>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
