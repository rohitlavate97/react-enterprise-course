import { z } from 'zod';

/**
 * The My-Ekart REST contract (course roadmap §API), as Zod schemas. The
 * storefront validates every backend response with these, whether it comes
 * from the in-process mock or from Spring Boot in Phase 20.
 */
export const moneyDto = z.object({
  amount: z.string().regex(/^-?\d+(\.\d{1,2})?$/),
  currency: z.literal('INR'),
});

export const categoryDto = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
});

export const productDto = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  price: moneyDto,
  mrp: moneyDto,
  rating: z.number().min(0).max(5),
  reviewCount: z.number().int().nonnegative(),
  image: z.string(),
  createdAt: z.iso.datetime(),
});

export const pageDto = <T extends z.ZodType>(item: T) =>
  z.object({
    content: z.array(item),
    page: z.object({
      size: z.number().int(),
      number: z.number().int(),
      totalElements: z.number().int(),
      totalPages: z.number().int(),
    }),
  });

export const availabilityDto = z.object({
  productId: z.uuid(),
  inStock: z.number().int().nonnegative(),
  deliveryDays: z.number().int().positive(),
});

export const reviewDto = z.object({
  id: z.string(),
  author: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string(),
  body: z.string(),
  createdAt: z.iso.datetime(),
});

export const cartDto = z.object({
  id: z.string(),
  items: z.array(
    z.object({
      id: z.string(),
      product: productDto,
      quantity: z.number().int().positive(),
      lineTotal: moneyDto,
    }),
  ),
  subtotal: moneyDto,
  shipping: moneyDto,
  total: moneyDto,
  itemCount: z.number().int().nonnegative(),
});

export const userDto = z.object({
  id: z.uuid(),
  email: z.email(),
  fullName: z.string(),
});

export const loginResponseDto = z.object({
  user: userDto,
  accessToken: z.string(),
  expiresIn: z.number().int().positive(),
});

export const orderDto = z.object({
  id: z.string(),
  number: z.string(),
  status: z.enum(['PLACED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  placedAt: z.iso.datetime(),
  total: moneyDto,
  itemCount: z.number().int().positive(),
});

export const problemDto = z.object({
  type: z.string().optional(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  code: z.string().optional(),
});

export type ProductDto = z.infer<typeof productDto>;
export type CartDto = z.infer<typeof cartDto>;
export type Problem = z.infer<typeof problemDto>;
