import { AppFooter } from '@/app/AppFooter';
import { ConfigContext } from '@/app/ConfigContext';
import type { AppConfig } from '@/config/env';
import { DevLab } from '@/dev/DevLab';
import { EmployeeDirectoryPage } from '@/features/employees/EmployeeDirectoryPage';
import { InvitePanel } from '@/features/invites/InvitePanel';
import { EnvironmentBanner } from '@/shared/components/EnvironmentBanner';
import { AppHeader } from '@/shared/layout/AppHeader';
import { AppShell } from '@/shared/layout/AppShell';
import { Sidebar } from '@/shared/layout/Sidebar';

interface AppProps {
  config: AppConfig;
}

export function App({ config }: AppProps) {
  return (
    // React 19: a context object is itself the provider (no .Provider needed).
    <ConfigContext value={config}>
      <div className="flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow"
        >
          Skip to main content
        </a>
        <EnvironmentBanner environment={config.environment} />

        <AppShell
          header={<AppHeader appName={config.appName} userName="Rohit" userRole="HR Admin" />}
          sidebar={<Sidebar activeHref="/employees" />}
        >
          <div className="space-y-8">
            <EmployeeDirectoryPage />
            <InvitePanel />
          </div>
          {import.meta.env.DEV && <DevLab />}
        </AppShell>

        <AppFooter />
      </div>
    </ConfigContext>
  );
}
