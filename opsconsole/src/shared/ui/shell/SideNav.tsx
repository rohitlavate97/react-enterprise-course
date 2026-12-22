import type { ComponentType, SVGProps } from 'react';
import { NavLink } from 'react-router';

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/**
 * NavLink knows whether its route is active and sets aria-current="page"
 * itself. `end` on "/" stops Overview being active on every page.
 */
export function SideNav({ items }: { items: readonly NavItem[] }) {
  return (
    <ul className="space-y-1">
      {items.map(({ label, href, icon: Icon }) => (
        <li key={href}>
          <NavLink
            to={href}
            end={href === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`
            }
          >
            <Icon className="size-5" aria-hidden="true" />
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
