import { useState, type ReactNode } from 'react';
import { MenuIcon } from '@/shared/components/icons';

interface AppShellProps {
  /** Product name or logo, top left. */
  brand: ReactNode;
  /** Usually a <SideNav>; Phase 09 fills it from the router and the user's role. */
  navigation: ReactNode;
  /** Right side of the header: theme menu, user menu, notifications… */
  headerActions?: ReactNode;
  children: ReactNode;
}

/**
 * The page frame. It takes its regions as slots (props that hold elements),
 * so it knows nothing about users, themes or routes: whoever renders the
 * shell composes those pieces and passes them in.
 */
export function AppShell({ brand, navigation, headerActions, children }: AppShellProps) {
  const [isNavOpen, setIsNavOpen] = useState(false);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr] md:grid-rows-[auto_1fr]">
      {/* First focusable element: lets keyboard users jump past the navigation. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:shadow"
      >
        Skip to main content
      </a>

      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          aria-label="Navigation"
          aria-expanded={isNavOpen}
          aria-controls="app-navigation"
          onClick={() => {
            setIsNavOpen((open) => !open);
          }}
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <MenuIcon className="size-5" />
        </button>
        <div className="font-semibold">{brand}</div>
        <div className="ml-auto flex items-center gap-2">{headerActions}</div>
      </header>

      <nav
        id="app-navigation"
        aria-label="Main"
        // Always visible from md up; toggled by the button on small screens.
        className={`${isNavOpen ? 'block' : 'hidden'} border-b border-slate-200 bg-white p-3 md:block md:border-r md:border-b-0 dark:border-slate-800 dark:bg-slate-900`}
      >
        {navigation}
      </nav>

      <main id="main" tabIndex={-1} className="min-w-0 p-4 outline-none md:p-8">
        {children}
      </main>
    </div>
  );
}
