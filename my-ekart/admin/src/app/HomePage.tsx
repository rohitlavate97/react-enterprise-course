import { Link } from 'react-router';
import { useCurrentUser } from '@/shared/auth/session';
import { visibleNav } from './navigation';

export function HomePage() {
  const user = useCurrentUser();
  const items = visibleNav(user);
  return (
    <>
      <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="block rounded-xl bg-white p-6 font-semibold hover:shadow">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
