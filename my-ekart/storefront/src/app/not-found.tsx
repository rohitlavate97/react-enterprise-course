import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">We could not find that page</h1>
      <p className="mt-2 text-fg-muted">
        The product may have been removed, or the link may be wrong.
      </p>
      <Link href="/products" className="mt-6 inline-block font-medium text-brand underline">
        Browse all products
      </Link>
    </div>
  );
}
