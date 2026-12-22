import {
  DropdownItem,
  DropdownMenu,
  DropdownRoot,
  DropdownSeparator,
  DropdownTrigger,
} from '@/shared/ui/dropdown/Dropdown';

/** Compound menu button: <Dropdown> owns open state and focus; the parts read it from context. */
export const Dropdown = Object.assign(DropdownRoot, {
  Trigger: DropdownTrigger,
  Menu: DropdownMenu,
  Item: DropdownItem,
  Separator: DropdownSeparator,
});
