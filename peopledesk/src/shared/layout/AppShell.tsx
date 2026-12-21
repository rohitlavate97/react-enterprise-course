import type { ReactNode } from 'react';

interface AppShellProps {
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
}

/**
 * Page layout with three slots. AppShell decides *where* things go;
 * the caller decides *what* goes there. This is composition: the shell
 * knows nothing about employees, navigation items or users.
 */
export function AppShell({ header, sidebar, children }: AppShellProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {header}
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white md:block">
          {sidebar}
        </aside>
        <main id="main-content" className="min-w-0 flex-1 px-6 py-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
