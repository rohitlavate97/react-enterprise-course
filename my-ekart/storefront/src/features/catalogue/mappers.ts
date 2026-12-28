import type { ProductDto } from '@/shared/api/contract';
import { parseAmount } from '@/shared/lib/money';
import type { Product } from './types';

/** Contract DTO → domain product: money as integer paise. Pure, so client-safe. */
export function toProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    slug: dto.slug,
    name: dto.name,
    category: dto.category,
    description: dto.description,
    price: parseAmount(dto.price.amount),
    mrp: parseAmount(dto.mrp.amount),
    rating: dto.rating,
    reviewCount: dto.reviewCount,
    image: dto.image,
  };
}
