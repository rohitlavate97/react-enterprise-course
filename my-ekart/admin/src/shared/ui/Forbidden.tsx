import { Link } from 'react-router';

export function Forbidden() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">You do not have access to this page</h1>
      <p className="mt-2 text-stone-600">Ask an administrator if you need it for your work.</p>
      <Link to="/" className="mt-6 inline-block font-medium text-orange-700 underline">
        Back to the dashboard
      </Link>
    </div>
  );
}
