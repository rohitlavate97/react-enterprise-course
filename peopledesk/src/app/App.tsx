import type { AppConfig } from '@/config/env';
import { DevLab } from '@/dev/DevLab';
import { WelcomePage } from '@/features/welcome/WelcomePage';
import { EnvironmentBanner } from '@/shared/components/EnvironmentBanner';

interface AppProps {
  config: AppConfig;
}

export function App({ config }: AppProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <EnvironmentBanner environment={config.environment} />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-lg font-bold text-brand-700">{config.appName}</span>
          <span className="text-sm text-slate-500">Employee Management</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <WelcomePage config={config} />
        {/* import.meta.env.DEV is replaced with `false` in production builds,
            so DevLab and everything it imports is removed from the bundle. */}
        {import.meta.env.DEV && <DevLab />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-500">
        {config.appName} v{config.version}
      </footer>
    </div>
  );
}
