import { useConfig } from '@/app/ConfigContext';

/** Reads configuration from context instead of receiving it as props. */
export function AppFooter() {
  const { appName, version, environment } = useConfig();
  return (
    <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-500">
      {appName} v{version} · {environment}
    </footer>
  );
}
