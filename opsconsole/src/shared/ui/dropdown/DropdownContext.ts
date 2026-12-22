import { createContext, use, type RefObject } from 'react';

export type InitialFocus = 'first' | 'last';

export interface DropdownContextValue {
  isOpen: boolean;
  /** Opens the menu and says which item receives focus. */
  open: (focus: InitialFocus) => void;
  /** Closes the menu; by default focus returns to the trigger. */
  close: (options?: { restoreFocus?: boolean }) => void;
  initialFocus: InitialFocus;
  triggerId: string;
  menuId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export const DropdownContext = createContext<DropdownContextValue | null>(null);

export function useDropdownContext(part: string): DropdownContextValue {
  const value = use(DropdownContext);
  if (value === null) throw new Error(`<Dropdown.${part}> must be used inside <Dropdown>.`);
  return value;
}
