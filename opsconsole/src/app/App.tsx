import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { ThemeMenu } from '@/features/shell/ThemeMenu';
import { UserMenu } from '@/features/shell/UserMenu';
import { USERS } from '@/features/users/users.mock';
import { HomeIcon, ListIcon, SettingsIcon, ShieldIcon } from '@/shared/components/icons';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import { AppShell } from '@/shared/ui/shell/AppShell';
import { SideNav, type NavItem } from '@/shared/ui/shell/SideNav';

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Overview', href: '/', icon: HomeIcon },
  { label: 'Roles', href: '/roles', icon: ShieldIcon },
  { label: 'Audit log', href: '/audit', icon: ListIcon },
  { label: 'Settings', href: '/settings', icon: SettingsIcon },
];

/** Until Phase 09 adds sign-in, the first mock user is "signed in". */
const CURRENT_USER = USERS[0] ?? null;

export function App() {
  return (
    <ThemeProvider>
      <AppShell
        brand={
          <span>
            Ops<span className="text-brand-600 dark:text-brand-400">Console</span>
          </span>
        }
        navigation={<SideNav items={NAV_ITEMS} currentHref="/" />}
        headerActions={
          <>
            <ThemeMenu />
            {CURRENT_USER && <UserMenu user={CURRENT_USER} />}
          </>
        }
      >
        <DashboardPage />
      </AppShell>
    </ThemeProvider>
  );
}
