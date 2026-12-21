import { version as reactVersion } from 'react';
import type { AppConfig } from '@/config/env';

interface WelcomePageProps {
  config: AppConfig;
}

interface InfoItem {
  label: string;
  value: string;
}

export function WelcomePage({ config }: WelcomePageProps) {
  const items: InfoItem[] = [
    { label: 'Environment', value: config.environment },
    { label: 'API base URL', value: config.apiBaseUrl },
    { label: 'React', value: reactVersion },
    { label: 'App version', value: config.version },
  ];

  return (
    <section aria-labelledby="welcome-heading">
      <h1 id="welcome-heading" className="text-3xl font-bold text-slate-900">
        Welcome to {config.appName}
      </h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        The project is set up with strict TypeScript, ESLint, Prettier and Tailwind CSS. From Phase
        02 onward this screen becomes the employee directory.
      </p>

      <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
          >
            <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {item.label}
            </dt>
            <dd className="mt-1 truncate font-mono text-sm text-slate-900" title={item.value}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
