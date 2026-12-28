import { NavLink, Outlet } from 'react-router';
import { signOut } from '@/features/auth';
import { useCurrentUser } from '@/shared/auth/session';
import { visibleNav } from './navigation';

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Administrator',
  CATALOG_MANAGER: 'Catalogue manager',
  CATALOG_EDITOR: 'Catalogue editor',
  SUPPORT: 'Support',
};

export function AppShell() {
  const user = useCurrentUser();
  return (
    <div className="min-h-dvh bg-stone-100 text-stone-900">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:p-2"
      >
        Skip to content
      </a>
      <header className="flex flex-wrap items-center gap-4 bg-stone-900 px-6 py-3 text-white">
        <span className="font-bold">My-Ekart Admin</span>
        <nav aria-label="Main" className="flex flex-1 flex-wrap gap-1">
          {visibleNav(user).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-white/15 font-semibold' : 'hover:bg-white/10'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        {user && (
          <div className="flex items-center gap-3 text-sm">
            <span>
              {user.name} · {ROLE_LABEL[user.role] ?? user.role}
            </span>
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg border border-white/40 px-3 py-1.5"
            >
              Sign out
            </button>
          </div>
        )}
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl p-6">
        <Outlet />
      </main>
    </div>
  );
}
