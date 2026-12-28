import { useQuery } from '@tanstack/react-query';
import { useState, type SubmitEvent } from 'react';
import { Link, useParams } from 'react-router';
import { usePermission } from '@/shared/auth/usePermission';
import { formText } from '@/shared/lib/form';
import { parseAmount, toAmount } from '@/shared/lib/money';
import { ErrorMessage } from '@/shared/ui/ErrorMessage';
import { PageHeader } from '@/shared/ui/PageHeader';
import { productQuery, useUpdateProduct, type AdminProduct } from './api';

export function ProductEditPage() {
  const { id = '' } = useParams();
  const product = useQuery(productQuery(id));
  if (product.isError) return <ErrorMessage error={product.error} />;
  if (product.isPending) return <p role="status">Loading product…</p>;
  // key: a fresh form for each product (keeping the "Saved." state after a save).
  return <ProductForm key={product.data.id} product={product.data} />;
}

const field =
  'min-h-10 rounded-lg border border-stone-400 px-3 disabled:bg-stone-100 disabled:text-stone-500';

function ProductForm({ product }: { product: AdminProduct }) {
  const canWrite = usePermission('product:write');
  const canPrice = usePermission('product:price');
  const update = useUpdateProduct(product);
  const [saved, setSaved] = useState(false);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaved(false);
    update.mutate(
      {
        name: formText(data, 'name').trim(),
        // A disabled field is not submitted: keep the current price.
        price: canPrice ? parseAmount(formText(data, 'price')) : product.price,
        stock: Number(data.get('stock')),
        active: data.get('active') === 'on',
      },
      {
        onSuccess: () => {
          setSaved(true);
        },
      },
    );
  }

  return (
    <>
      <PageHeader title={canWrite ? `Edit ${product.name}` : product.name}>
        <Link to="/products" className="text-sm font-medium underline">
          Back to products
        </Link>
      </PageHeader>
      <form onSubmit={submit} className="flex max-w-lg flex-col gap-4 rounded-xl bg-white p-6">
        {update.isError && <ErrorMessage error={update.error} />}
        {saved && (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
            Saved.
          </p>
        )}
        <fieldset disabled={!canWrite} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Name
            <input
              name="name"
              defaultValue={product.name}
              required
              minLength={3}
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Price (₹)
            <input
              name="price"
              defaultValue={toAmount(product.price)}
              inputMode="decimal"
              pattern="\d+(\.\d{1,2})?"
              disabled={!canPrice}
              aria-describedby={canPrice ? undefined : 'price-note'}
              className={field}
            />
          </label>
          {!canPrice && (
            <p id="price-note" className="-mt-3 text-xs text-stone-600">
              Changing prices needs the price permission.
            </p>
          )}
          <label className="flex flex-col gap-1 text-sm font-medium">
            Stock
            <input
              name="stock"
              type="number"
              min={0}
              defaultValue={product.stock}
              required
              className={field}
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              name="active"
              type="checkbox"
              defaultChecked={product.active}
              className="size-4"
            />
            Shown in the storefront
          </label>
          {canWrite && (
            <button
              type="submit"
              aria-disabled={update.isPending}
              className="min-h-11 rounded-lg bg-stone-900 font-semibold text-white aria-disabled:opacity-70"
            >
              {update.isPending ? 'Saving…' : 'Save changes'}
            </button>
          )}
        </fieldset>
      </form>
    </>
  );
}
