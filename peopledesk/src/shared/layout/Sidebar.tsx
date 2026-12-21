import type { ReactNode } from 'react';
import {
  BuildingIcon,
  CalendarIcon,
  ChartIcon,
  SettingsIcon,
  UsersIcon,
} from '@/shared/components/icons';

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Employees', href: '/employees', icon: <UsersIcon /> },
  { label: 'Departments', href: '/departments', icon: <BuildingIcon /> },
  { label: 'Leave', href: '/leave', icon: <CalendarIcon /> },
  { label: 'Reports', href: '/reports', icon: <ChartIcon /> },
  { label: 'Settings', href: '/settings', icon: <SettingsIcon /> },
];

interface SidebarProps {
  /** href of the current page. Real routing arrives in Phase 09. */
  activeHref: string;
}

export function Sidebar({ activeHref }: SidebarProps) {
  return (
    <nav aria-label="Main" className="p-3">
      <ul className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === activeHref;
          return (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {item.icon}
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
