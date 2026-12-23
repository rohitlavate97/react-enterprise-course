import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * The page's <h1> and document title. tabIndex={-1} lets the router move
 * focus here after a navigation (see RouteFocus), so screen-reader users
 * hear where they arrived. React 19 hoists <title> into <head>.
 */
export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <title>{`${title} · ${t('app.name')}`}</title>
      <h1 tabIndex={-1} className="text-2xl font-semibold tracking-tight focus:outline-none">
        {title}
      </h1>
      {children}
    </div>
  );
}
