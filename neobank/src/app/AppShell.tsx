import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigation } from 'react-router';
import type { AccountId } from '@/domain/account';
import { TransferContext } from '@/features/transfers/TransferContext';
import { prefetchRoute } from '@/app/routeModules';
import { RouteFocus } from '@/app/RouteFocus';
import { Settings } from '@/app/Settings';
import { LiveStatus } from '@/realtime/LiveStatus';
import { useLiveUpdates } from '@/realtime/useLiveUpdates';
import { NotificationBell } from '@/shared/notifications/NotificationBell';
import { Toaster } from '@/shared/notifications/Toaster';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared/ui/cn';
import { SendIcon } from '@/shared/ui/icons';

/**
 * The dialog (with react-hook-form and its resolver) loads the first time a
 * transfer is started, not with every page view.
 */
const TransferDialog = lazy(async () => ({
  default: (await import('@/features/transfers/TransferDialog')).TransferDialog,
}));

const NAV = [
  { to: '/', key: 'nav.overview' },
  { to: '/activity', key: 'nav.activity' },
  { to: '/documents', key: 'nav.documents' },
  { to: '/status', key: 'nav.status' },
] as const;

export function AppShell() {
  const { t } = useTranslation();
  const live = useLiveUpdates();
  const navigation = useNavigation();
  const loading = navigation.state === 'loading';
  const [transferLoaded, setTransferLoaded] = useState(false);
  const [transfer, setTransfer] = useState<{ open: boolean; from: AccountId | undefined }>({
    open: false,
    from: undefined,
  });

  return (
    <TransferContext
      value={{
        openTransfer: (from) => {
          setTransferLoaded(true);
          setTransfer({ open: true, from });
        },
      }}
    >
      <RouteFocus />
      {/* First focusable element: keyboard users skip the header (WCAG 2.4.1). */}
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-accent px-4 py-2 font-medium text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('app.skipLink')}
      </a>
      <div className="flex min-h-dvh flex-col">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
            <span className="flex items-center gap-2 text-lg font-bold text-accent">
              <span
                aria-hidden="true"
                className="grid size-8 place-items-center rounded-lg bg-accent text-sm text-accent-fg"
              >
                N
              </span>
              {t('app.name')}
            </span>
            <nav aria-label={t('app.navLabel')} className="mr-auto">
              <ul className="flex flex-wrap gap-1">
                {NAV.map(({ to, key }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={to === '/'}
                      onMouseEnter={() => {
                        prefetchRoute(to);
                      }}
                      onFocus={() => {
                        prefetchRoute(to);
                      }}
                      className={({ isActive }) =>
                        cn(
                          'inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-medium',
                          isActive
                            ? 'bg-accent-soft text-accent-soft-fg'
                            : 'text-fg-muted hover:bg-surface-muted hover:text-fg',
                        )
                      }
                    >
                      {t(key)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <LiveStatus status={live} />
            <NotificationBell />
            <Settings />
            <Button
              onPointerEnter={() => {
                setTransferLoaded(true); // start loading the dialog on intent
              }}
              onFocus={() => {
                setTransferLoaded(true);
              }}
              onClick={() => {
                setTransferLoaded(true);
                setTransfer({ open: true, from: undefined });
              }}
            >
              <SendIcon className="size-4" />
              {t('transfer.open')}
            </Button>
          </div>
          <p className="bg-warning-soft px-4 py-1.5 text-center text-xs font-medium text-warning">
            {t('app.simulated')}
          </p>
        </header>
        {/* A lazy page is loading: a thin bar at the top, and aria-busy on <main>. */}
        <div
          aria-hidden="true"
          className={cn(
            'fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-accent transition-transform duration-700',
            loading ? 'scale-x-75' : 'scale-x-0 duration-0',
          )}
        />
        <main
          id="main"
          tabIndex={-1}
          aria-busy={loading}
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6"
        >
          <Outlet />
        </main>
      </div>
      <Toaster />
      {transferLoaded && (
        <Suspense fallback={null}>
          <TransferDialog
            open={transfer.open}
            presetAccountId={transfer.from}
            onClose={() => {
              setTransfer((current) => ({ ...current, open: false }));
            }}
          />
        </Suspense>
      )}
    </TransferContext>
  );
}
