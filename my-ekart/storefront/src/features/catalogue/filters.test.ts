import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTERS, filtersToQuery, parseFilters } from '@/features/catalogue/filters';

describe('catalogue filters', () => {
  it('reads valid search params', () => {
    expect(
      parseFilters({
        q: ' kettle ',
        category: 'home-kitchen',
        minPrice: '500',
        maxPrice: '2000',
        inStock: '1',
        sort: 'price-asc',
        page: '2',
      }),
    ).toEqual({
      q: 'kettle',
      category: 'home-kitchen',
      minPrice: 500,
      maxPrice: 2000,
      inStock: true,
      sort: 'price-asc',
      page: 2,
    });
  });

  it('falls back to defaults for anything malformed, instead of failing the page', () => {
    expect(
      parseFilters({
        category: '<script>',
        minPrice: '-5',
        maxPrice: 'lots',
        sort: 'cheapest',
        page: '0',
      }),
    ).toEqual({ ...DEFAULT_FILTERS });
  });

  it('takes the first of repeated params', () => {
    expect(parseFilters({ sort: ['rating', 'newest'] }).sort).toBe('rating');
  });

  it('writes canonical query strings without defaults', () => {
    expect(filtersToQuery(DEFAULT_FILTERS)).toBe('');
    expect(filtersToQuery({ ...DEFAULT_FILTERS, category: 'books', sort: 'newest', page: 3 })).toBe(
      '?category=books&sort=newest&page=3',
    );
  });
});
