import { ROLE_LABELS, type CurrentUser } from '@/features/users/user';
import { ChevronDownIcon } from '@/shared/components/icons';
import { Dropdown } from '@/shared/ui/dropdown';

interface UserMenuProps {
  /** Passed straight in by whoever composes the shell: no context needed. */
  user: CurrentUser;
  /** Undefined until Phase 09 adds authentication: the item shows as disabled. */
  onSignOut?: (() => void) | undefined;
}

export function UserMenu({ user, onSignOut }: UserMenuProps) {
  return (
    <Dropdown>
      <Dropdown.Trigger variant="ghost" size="sm">
        <span className="hidden sm:inline">{user.fullName}</span>
        <span className="sm:hidden">Account</span>
        <ChevronDownIcon className="size-4" />
      </Dropdown.Trigger>
      <Dropdown.Menu align="end">
        <div className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
          Signed in as {user.roles.map((role) => ROLE_LABELS[role]).join(', ')}
        </div>
        <Dropdown.Separator />
        <Dropdown.Item
          disabled={onSignOut === undefined}
          onSelect={() => {
            onSignOut?.();
          }}
        >
          Sign out
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}
