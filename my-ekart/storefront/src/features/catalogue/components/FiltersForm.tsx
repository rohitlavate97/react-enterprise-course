import { SORTS, type ProductFilters, type SortKey } from '@/features/catalogue/filters';
import type { Category } from '../types';

const SORT_LABELS: Record<SortKey, string> = {
  popular: 'Popularity',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  rating: 'Customer rating',
  newest: 'Newest first',
};

const field = 'min-h-10 rounded-control border border-line-strong bg-surface px-3 text-sm';

/**
 * A plain GET form: the filters become the URL, so results can be shared,
 * bookmarked and indexed, and the form works before (or without) JavaScript.
 * `key` resets the uncontrolled fields when the URL changes.
 */
export function FiltersForm({
  filters,
  categories,
}: {
  filters: ProductFilters;
  categories: Category[];
}) {
  return (
    <form
      key={JSON.stringify(filters)}
      action="/products"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4"
      aria-label="Filter products"
    >
      <div className="flex flex-col gap-1">
        <label htmlFor="f-q" className="text-sm font-medium">
          Search
        </label>
        <input id="f-q" name="q" type="search" defaultValue={filters.q} className={field} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="f-category" className="text-sm font-medium">
          Category
        </label>
        <select
          id="f-category"
          name="category"
          defaultValue={filters.category ?? ''}
          className={field}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-sm font-medium">Price (₹)</legend>
        <div className="flex items-center gap-2">
          <label htmlFor="f-min" className="sr-only">
            Minimum price
          </label>
          <input
            id="f-min"
            name="minPrice"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Min"
            defaultValue={filters.minPrice}
            className={`${field} w-full`}
          />
          <span aria-hidden="true">–</span>
          <label htmlFor="f-max" className="sr-only">
            Maximum price
          </label>
          <input
            id="f-max"
            name="maxPrice"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="Max"
            defaultValue={filters.maxPrice}
            className={`${field} w-full`}
          />
        </div>
      </fieldset>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="inStock"
          value="1"
          defaultChecked={filters.inStock}
          className="size-4 accent-brand"
        />
        In stock only
      </label>
      <div className="flex flex-col gap-1">
        <label htmlFor="f-sort" className="text-sm font-medium">
          Sort by
        </label>
        <select id="f-sort" name="sort" defaultValue={filters.sort} className={field}>
          {(Object.keys(SORTS) as SortKey[]).map((key) => (
            <option key={key} value={key}>
              {SORT_LABELS[key]}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="min-h-10 rounded-control bg-brand font-semibold text-brand-fg hover:bg-brand-strong"
      >
        Apply filters
      </button>
    </form>
  );
}
