import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { formatPrice } from '@/shared/lib/money';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { PageHeader } from '@/shared/ui/PageHeader';
import { productsQuery } from './api';

export function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const products = useQuery(productsQuery(q));
  const canEdit = usePermission('product:write');

  return (
    <>
      <PageHeader title="Products">
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            placeholder="Search products"
            defaultValue={q}
            onChange={(event) => {
              setParams(event.target.value ? { q: event.target.value } : {}, { replace: true });
            }}
            className="min-h-10 rounded-lg border border-stone-400 px-3"
          />
        </label>
      </PageHeader>
      {products.isError && <ErrorMessage error={products.error} />}
      {products.isPending ? (
        <p role="status">Loading products…</p>
      ) : (
        <table className="w-full rounded-xl bg-white text-left text-sm">
          <caption className="sr-only">Products</caption>
          <thead className="text-stone-600">
            <tr>
              <th scope="col" className="p-3">
                Name
              </th>
              <th scope="col" className="p-3">
                Category
              </th>
              <th scope="col" className="p-3 text-right">
                Price
              </th>
              <th scope="col" className="p-3 text-right">
                Stock
              </th>
              <th scope="col" className="p-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {products.data?.map((product) => (
              <tr key={product.id} className="border-t border-stone-200">
                <td className="p-3 font-medium">
                  {product.name}
                  {!product.active && (
                    <span className="ml-2 rounded bg-stone-200 px-1.5 text-xs">Inactive</span>
                  )}
                </td>
                <td className="p-3">{product.category}</td>
                <td className="p-3 text-right">{formatPrice(product.price)}</td>
                <td className="p-3 text-right">{product.stock}</td>
                <td className="p-3 text-right">
                  <Link
                    to={`/products/${product.id}`}
                    aria-label={`${canEdit ? 'Edit' : 'View'} ${product.name}`}
                    className="font-medium text-orange-700 underline"
                  >
                    {canEdit ? 'Edit' : 'View'}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
