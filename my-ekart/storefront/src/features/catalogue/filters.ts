import { z } from 'zod';

export const SORTS = {
  popular: 'popularity,desc',
  'price-asc': 'price,asc',
  'price-desc': 'price,desc',
  rating: 'rating,desc',
  newest: 'createdAt,desc',
} as const;
export type SortKey = keyof typeof SORTS;

/** Search params arrive as string | string[] | undefined: take the first. */
const first = z.preprocess((v) => (Array.isArray(v) ? v[0] : v), z.string().optional());
const rupees = first.transform((v) => {
  const n = Number(v);
  return v !== undefined && v !== '' && Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
});

/**
 * The catalogue's URL is its state (as in Phase 14): /products?q=kettle&sort=price-asc.
 * Anything malformed falls back to a default instead of failing the page,
 * because URLs are user input and get shared, truncated and edited.
 */
export const productFiltersSchema = z.object({
  q: first.transform((v) => v?.trim().slice(0, 100) ?? ''),
  category: first.transform((v) => (v && /^[a-z-]{1,40}$/.test(v) ? v : undefined)),
  minPrice: rupees,
  maxPrice: rupees,
  inStock: first.transform((v) => v === '1' || v === 'true'),
  sort: first.transform((v): SortKey => (v && v in SORTS ? (v as SortKey) : 'popular')),
  page: first.transform((v) => {
    const n = Number(v);
    return Number.isInteger(n) && n >= 1 && n <= 1000 ? n : 1;
  }),
});
export type ProductFilters = z.infer<typeof productFiltersSchema>;

export function parseFilters(
  searchParams: Record<string, string | string[] | undefined>,
): ProductFilters {
  return productFiltersSchema.parse(searchParams);
}

/** The canonical query string for a set of filters: defaults omitted, stable order. */
export function filtersToQuery(filters: Partial<ProductFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  if (filters.minPrice !== undefined) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set('maxPrice', String(filters.maxPrice));
  if (filters.inStock) params.set('inStock', '1');
  if (filters.sort && filters.sort !== 'popular') params.set('sort', filters.sort);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  const query = params.toString();
  return query ? `?${query}` : '';
}

/** No filters: every product, most popular first. */
export const DEFAULT_FILTERS: ProductFilters = parseFilters({});
