import { MoonIcon, SunIcon } from '@/shared/components/icons';
import type { ThemePreference } from '@/shared/theme/theme';
import { useTheme } from '@/shared/theme/ThemeContext';
import { Dropdown } from '@/shared/ui/dropdown';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Match system' },
];

/** Reads and changes the theme through context: no props needed from the shell. */
export function ThemeMenu() {
  const { preference, resolvedTheme, setPreference } = useTheme();
  const Icon = resolvedTheme === 'dark' ? MoonIcon : SunIcon;
  return (
    <Dropdown>
      <Dropdown.Trigger variant="ghost" size="sm" aria-label="Theme">
        <Icon className="size-5" />
      </Dropdown.Trigger>
      <Dropdown.Menu align="end">
        {OPTIONS.map((option) => (
          <Dropdown.Item
            key={option.value}
            checked={preference === option.value}
            onSelect={() => {
              setPreference(option.value);
            }}
          >
            {option.label}
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  );
}
