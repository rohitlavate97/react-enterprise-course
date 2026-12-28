import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { adminOrderDto, type AdminOrderDto } from '@/shared/api/contract';
import { http } from '@/shared/api/http';
import { parseAmount, type Paise } from '@/shared/lib/money';

export type AdminOrder = Omit<AdminOrderDto, 'total'> & { total: Paise };
const toOrder = (dto: AdminOrderDto): AdminOrder => ({
  ...dto,
  total: parseAmount(dto.total.amount),
});

export const ordersQuery = () =>
  queryOptions({
    queryKey: ['orders'],
    queryFn: async () => (await http('/orders', z.array(adminOrderDto))).map(toOrder),
  });

export function useRefund() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (orderId: string) =>
      toOrder(await http(`/orders/${orderId}/refund`, adminOrderDto, { method: 'POST' })),
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: ['orders'] });
      await client.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export const isRefundable = (order: AdminOrder) =>
  order.status !== 'REFUNDED' && order.status !== 'CANCELLED';
