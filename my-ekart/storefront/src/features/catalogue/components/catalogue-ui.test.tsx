// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FiltersForm } from '@/features/catalogue/components/FiltersForm';
import { Pagination } from '@/features/catalogue/components/Pagination';
import { Price } from '@/features/catalogue/components/Price';
import { ProductCard } from '@/features/catalogue/components/ProductCard';
import { DEFAULT_FILTERS } from '@/features/catalogue/filters';
import type { Product } from '../types';

const product: Product = {
  id: 'p1',
  slug: 'brewmate-electric-kettle-1-5-l',
  name: 'BrewMate Electric Kettle 1.5 L',
  category: 'home-kitchen',
  description: 'Auto shut-off',
  price: 89_900,
  mrp: 109_900,
  rating: 4.3,
  reviewCount: 6230,
  image: '/products/brewmate-electric-kettle-1-5-l.png',
};

describe('catalogue UI', () => {
  it('shows price, M.R.P. and discount, or just the price', () => {
    const { rerender } = render(<Price price={89_900} mrp={109_900} />);
    expect(screen.getByText('₹899')).toBeInTheDocument();
    expect(screen.getByText('₹1,099')).toContainHTML('s');
    expect(screen.getByText('18% off')).toBeInTheDocument();
    rerender(<Price price={89_900} mrp={89_900} />);
    expect(screen.queryByText(/off/)).not.toBeInTheDocument();
  });

  it('makes each product card one link with the product name, at the requested heading level', () => {
    render(<ProductCard product={product} heading="h2" />);
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2, name: product.name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: product.name })).toHaveAttribute(
      'href',
      `/products/${product.slug}`,
    );
    expect(screen.getByText('4.3').parentElement).toHaveTextContent('4.3★ out of 5');
  });

  it('paginates with canonical URLs and marks the current page', () => {
    render(
      <Pagination
        basePath="/products"
        filters={{ ...DEFAULT_FILTERS, category: 'books', page: 2 }}
        totalPages={3}
      />,
    );
    const nav = screen.getByRole('navigation', { name: 'Pages' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/products?category=books',
      '/products?category=books&page=2',
      '/products?category=books&page=3',
    ]);
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent('2');
  });

  it('renders nothing for a single page', () => {
    const { container } = render(
      <Pagination basePath="/products" filters={DEFAULT_FILTERS} totalPages={1} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('pre-fills the filter form from the URL, as a GET form to /products', () => {
    render(
      <FiltersForm
        filters={{
          ...DEFAULT_FILTERS,
          q: 'kettle',
          maxPrice: 2000,
          inStock: true,
          sort: 'price-asc',
        }}
        categories={[{ id: 'home-kitchen', name: 'Home & Kitchen', description: '' }]}
      />,
    );
    const form = screen.getByRole('form', { name: 'Filter products' });
    expect(form).toHaveAttribute('action', '/products');
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('kettle');
    expect(screen.getByRole('spinbutton', { name: 'Maximum price' })).toHaveValue(2000);
    expect(screen.getByRole('checkbox', { name: 'In stock only' })).toBeChecked();
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveValue('price-asc');
  });
});
