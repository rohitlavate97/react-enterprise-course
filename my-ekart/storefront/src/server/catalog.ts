import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';
import { z } from 'zod';
import { parseAmount } from '@/lib/money';
import { SORTS, type ProductFilters } from '@/lib/filters';
import type { Availability, Category, Page, Product, Review } from '@/lib/types';
import { api, ApiError } from '@/server/api/client';
import {
  availabilityDto,
  categoryDto,
  pageDto,
  productDto,
  reviewDto,
  type ProductDto,
} from '@/server/api/contract';

export const PAGE_SIZE = 12;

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

/*
 * Catalogue data is the same for every visitor, so it is cached on the
 * server ('use cache') and becomes part of each page's prerendered static
 * shell. Tags let an admin change (Phase 19) refresh exactly what changed.
 */

export async function getCategories(): Promise<Category[]> {
  'use cache';
  cacheLife('days');
  cacheTag('categories');
  return api('/categories', z.array(categoryDto));
}

export async function getProduct(slug: string): Promise<Product | null> {
  'use cache';
  cacheLife('hours');
  cacheTag('products', `product:${slug}`);
  try {
    return toProduct(await api(`/products/${slug}`, productDto));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function searchProducts(filters: ProductFilters): Promise<Page<Product>> {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  const result = await api('/products', pageDto(productDto), {
    query: {
      q: filters.q,
      category: filters.category,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      inStock: filters.inStock || undefined,
      sort: SORTS[filters.sort],
      page: filters.page - 1,
      size: PAGE_SIZE,
    },
  });
  return {
    items: result.content.map(toProduct),
    page: result.page.number + 1,
    totalItems: result.page.totalElements,
    totalPages: result.page.totalPages,
  };
}

/** Every slug, for generateStaticParams and the sitemap. */
export async function getAllSlugs(): Promise<string[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  const result = await api('/products', pageDto(productDto), { query: { size: 48 } });
  return result.content.map((p) => p.slug);
}

export async function getReviews(slug: string): Promise<Review[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(`reviews:${slug}`);
  return api(`/products/${slug}/reviews`, z.array(reviewDto));
}

/**
 * Stock changes with every order, so it is NOT cached: each request asks the
 * inventory service. connection() marks it as request-time work; without it
 * the mock (which answers from memory) would be frozen into the build.
 */
export async function getAvailability(slug: string): Promise<Availability> {
  await connection();
  const dto = await api(`/products/${slug}/availability`, availabilityDto);
  return { inStock: dto.inStock, deliveryDays: dto.deliveryDays };
}
