import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { adminProductDto, type AdminProductDto } from '@/shared/api/contract';
import { http } from '@/shared/api/http';
import { parseAmount, toAmount, type Paise } from '@/shared/lib/money';

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: Paise;
  stock: number;
  active: boolean;
  updatedAt: string;
}

const toProduct = (dto: AdminProductDto): AdminProduct => ({
  ...dto,
  price: parseAmount(dto.price.amount),
});

export const productsQuery = (q: string) =>
  queryOptions({
    queryKey: ['products', { q }],
    queryFn: async () =>
      (await http(`/products?q=${encodeURIComponent(q)}`, z.array(adminProductDto))).map(toProduct),
  });

export const productQuery = (id: string) =>
  queryOptions({
    queryKey: ['products', id],
    queryFn: async () =>
      toProduct(await http(`/products/${encodeURIComponent(id)}`, adminProductDto)),
  });

export interface ProductChanges {
  name: string;
  price: Paise;
  stock: number;
  active: boolean;
}

/** Sends only what changed, so an editor without product:price never sends a price. */
export function useUpdateProduct(original: AdminProduct) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (changes: ProductChanges) => {
      const body = {
        ...(changes.name !== original.name && { name: changes.name }),
        ...(changes.price !== original.price && {
          price: { amount: toAmount(changes.price), currency: 'INR' },
        }),
        ...(changes.stock !== original.stock && { stock: changes.stock }),
        ...(changes.active !== original.active && { active: changes.active }),
      };
      return toProduct(
        await http(`/products/${original.id}`, adminProductDto, { method: 'PATCH', body }),
      );
    },
    onSuccess: async (product) => {
      client.setQueryData(productQuery(product.id).queryKey, product);
      await client.invalidateQueries({ queryKey: ['products'] });
      await client.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}
