import { Avatar } from '@/shared/components/Avatar';

interface AppHeaderProps {
  appName: string;
  userName: string;
  userRole: string;
}

export function AppHeader({ appName, userName, userRole }: AppHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
      <a href="/" className="text-lg font-bold text-brand-700">
        {appName}
      </a>
      <div className="flex items-center gap-3">
        <div className="text-right leading-tight">
          <p className="text-sm font-medium text-slate-900">{userName}</p>
          <p className="text-xs text-slate-500">{userRole}</p>
        </div>
        <Avatar name={userName} size="sm" />
      </div>
    </header>
  );
}
