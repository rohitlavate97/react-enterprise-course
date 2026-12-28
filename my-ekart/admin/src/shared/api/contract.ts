import { z } from 'zod';
import { PERMISSIONS } from '@/shared/auth/permissions';

/** The admin part of the My-Ekart REST contract (Phase 19). */
export const moneyDto = z.object({
  amount: z.string().regex(/^-?\d+(\.\d{1,2})?$/),
  currency: z.literal('INR'),
});

export const principalDto = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  permissions: z.array(z.enum(PERMISSIONS)),
});

export const loginDto = z.object({
  user: principalDto,
  accessToken: z.string(),
  expiresIn: z.number().int(),
});

export const adminProductDto = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  category: z.string(),
  price: moneyDto,
  stock: z.number().int().nonnegative(),
  active: z.boolean(),
  updatedAt: z.iso.datetime(),
});

export const adminOrderDto = z.object({
  id: z.string(),
  number: z.string(),
  customer: z.string(),
  status: z.enum([
    'PENDING_PAYMENT',
    'PAID',
    'PAYMENT_FAILED',
    'PLACED',
    'PACKED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
    'REFUNDED',
  ]),
  total: moneyDto,
  placedAt: z.iso.datetime(),
});

export const adminUserDto = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: z.string(),
});

export const auditEntryDto = z.object({
  id: z.string(),
  at: z.iso.datetime(),
  actor: z.string(),
  action: z.string(),
  target: z.string(),
  detail: z.string(),
});

export const problemDto = z.object({
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  code: z.string().optional(),
});

export type AdminProductDto = z.infer<typeof adminProductDto>;
/** Orders the backend will refund (Phase 20: the same list as its SQL). */
export const REFUNDABLE: readonly AdminOrderDto['status'][] = [
  'PAID',
  'PLACED',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
];

export type AdminOrderDto = z.infer<typeof adminOrderDto>;
export type Problem = z.infer<typeof problemDto>;
