import { useEffect, useRef } from 'react';
import {
  Outlet,
  ScrollRestoration,
  useLoaderData,
  useLocation,
  useNavigation,
  useSubmit,
} from 'react-router';
import { NAV_ITEMS } from '@/app/navigation';
import type { rootLoader } from '@/app/rootLoader';
import { RouteBreadcrumbs } from '@/app/RouteBreadcrumbs';
import { hasPermission } from '@/features/auth/permissions';
import { NotificationBell } from '@/features/notifications/NotificationBell';
import { ThemeMenu } from '@/features/shell/ThemeMenu';
import { UserMenu } from '@/features/shell/UserMenu';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { NotificationTray } from '@/shared/notifications/NotificationTray';
import { AppShell } from '@/shared/ui/shell/AppShell';
import { SideNav } from '@/shared/ui/shell/SideNav';

/** The signed-in frame: shell, role-filtered menu, progress, breadcrumbs, page. */
export function RootLayout() {
  const { user } = useLoaderData<typeof rootLoader>();
  const navigation = useNavigation();
  const submit = useSubmit();
  const { pathname } = useLocation();
  const focusedPath = useRef(pathname);
  const isOnline = useOnlineStatus();

  // Dynamic menu: only the sections this user's role can open.
  const items = NAV_ITEMS.filter(
    (item) => item.permission === null || hasPermission(user, item.permission),
  );

  // A client-side navigation does not move focus like a page load does.
  // Move it to <main>, so keyboard and screen-reader users start at the new
  // content (synchronising the DOM's focus with the route: an effect).
  // Compare with the last path instead of a "first run" flag: Strict Mode
  // runs effects twice on mount, and a flag would be spent by the first run.
  useEffect(() => {
    if (focusedPath.current === pathname) return;
    focusedPath.current = pathname;
    document.getElementById('main')?.focus();
  }, [pathname]);

  return (
    <AppShell
      brand={
        <span>
          Ops<span className="text-brand-600 dark:text-brand-400">Console</span>
        </span>
      }
      navigation={<SideNav items={items} />}
      headerActions={
        <>
          <NotificationBell />
          <ThemeMenu />
          <UserMenu
            user={user}
            onSignOut={() => {
              void submit(null, { method: 'post', action: '/logout' });
            }}
          />
        </>
      }
    >
      {/* Visual only; the busy state is exposed on the page region below. */}
      {navigation.state !== 'idle' && (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-brand-600"
        />
      )}
      {!isOnline && (
        <p
          role="status"
          className="mb-4 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm dark:border-amber-800 dark:bg-amber-950/40"
        >
          You are offline. Changes will not be saved until your connection returns.
        </p>
      )}
      <RouteBreadcrumbs />
      <div aria-busy={navigation.state === 'loading'}>
        <Outlet />
      </div>
      <ScrollRestoration />
      <NotificationTray />
    </AppShell>
  );
}
