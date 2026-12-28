import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-stone-600">Check the address, or go back to the dashboard.</p>
      <Link to="/" className="mt-6 inline-block font-medium text-orange-700 underline">
        Back to the dashboard
      </Link>
    </div>
  );
}
