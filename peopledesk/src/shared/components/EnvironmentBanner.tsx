import type { AppEnvironment } from '@/config/env';

interface EnvironmentBannerProps {
  environment: AppEnvironment;
}

const STYLES: Record<Exclude<AppEnvironment, 'production'>, string> = {
  development: 'bg-sky-600',
  uat: 'bg-amber-500',
};

/**
 * A coloured strip shown on every non-production environment, so nobody
 * mistakes a test system for the live one (a common rule in banking and HR
 * systems where test data can look real).
 */
export function EnvironmentBanner({ environment }: EnvironmentBannerProps) {
  if (environment === 'production') {
    return null;
  }

  return (
    <div
      role="note"
      className={`${STYLES[environment]} px-4 py-1 text-center text-xs font-semibold tracking-wide text-white uppercase`}
    >
      {environment} environment – not for real data
    </div>
  );
}
