import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button, type ButtonProps } from '@/shared/components/Button';
import { useClickOutside } from '@/shared/hooks/useClickOutside';
import {
  DropdownContext,
  useDropdownContext,
  type InitialFocus,
} from '@/shared/ui/dropdown/DropdownContext';

const ITEM_SELECTOR = '[role^="menuitem"]:not([aria-disabled="true"])';

export function DropdownRoot({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialFocus, setInitialFocus] = useState<InitialFocus>('first');
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const baseId = useId();

  function open(focus: InitialFocus) {
    setInitialFocus(focus);
    setIsOpen(true);
  }

  function close({ restoreFocus = true }: { restoreFocus?: boolean } = {}) {
    setIsOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  // A press outside closes the menu without stealing focus from what was pressed.
  useClickOutside(
    rootRef,
    () => {
      close({ restoreFocus: false });
    },
    isOpen,
  );

  return (
    <DropdownContext
      value={{
        isOpen,
        open,
        close,
        initialFocus,
        triggerId: `${baseId}-trigger`,
        menuId: `${baseId}-menu`,
        triggerRef,
      }}
    >
      <div ref={rootRef} className="relative inline-block text-left">
        {children}
      </div>
    </DropdownContext>
  );
}

/** The menu button. Accepts every Button prop (variant, size, aria-label…). */
export function DropdownTrigger({ children, ...props }: ButtonProps) {
  const { isOpen, open, close, triggerId, menuId, triggerRef } = useDropdownContext('Trigger');

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      open(event.key === 'ArrowDown' ? 'first' : 'last');
    }
  }

  return (
    <Button
      variant="secondary"
      {...props}
      ref={triggerRef}
      id={triggerId}
      aria-haspopup="menu"
      aria-expanded={isOpen}
      // Point at the menu only while it exists.
      aria-controls={isOpen ? menuId : undefined}
      onKeyDown={handleKeyDown}
      onClick={() => {
        if (isOpen) close();
        else open('first');
      }}
    >
      {children}
    </Button>
  );
}

interface DropdownMenuProps {
  align?: 'start' | 'end';
  children: ReactNode;
}

export function DropdownMenu({ align = 'start', children }: DropdownMenuProps) {
  const { isOpen, close, initialFocus, triggerId, menuId } = useDropdownContext('Menu');
  const menuRef = useRef<HTMLDivElement>(null);

  const items = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

  // Move focus into the menu when it opens: synchronising with the DOM's focus.
  useEffect(() => {
    if (!isOpen) return;
    const all = Array.from(menuRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);
    (initialFocus === 'last' ? all.at(-1) : all[0])?.focus();
  }, [isOpen, initialFocus]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const list = items();
    const index = list.findIndex((item) => item === document.activeElement);
    const focusAt = (next: number) => {
      event.preventDefault();
      list[(next + list.length) % list.length]?.focus();
    };
    switch (event.key) {
      case 'ArrowDown':
        focusAt(index + 1);
        break;
      case 'ArrowUp':
        focusAt(index - 1);
        break;
      case 'Home':
        focusAt(0);
        break;
      case 'End':
        focusAt(list.length - 1);
        break;
      case 'Escape':
        // Handled here: an Escape inside a Modal must close the menu, not the modal.
        event.preventDefault();
        event.stopPropagation();
        close();
        break;
      case 'Tab':
        // Let focus move on naturally; just close.
        close({ restoreFocus: false });
        break;
    }
  }

  if (!isOpen) return null;
  return (
    <div
      ref={menuRef}
      id={menuId}
      role="menu"
      aria-labelledby={triggerId}
      onKeyDown={handleKeyDown}
      className={`absolute z-20 mt-1 min-w-44 rounded-md border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900 ${
        align === 'end' ? 'right-0' : 'left-0'
      }`}
    >
      {children}
    </div>
  );
}

interface DropdownItemProps {
  onSelect: () => void;
  /** Turns the item into a radio item (role="menuitemradio") with this state. */
  checked?: boolean;
  disabled?: boolean;
  tone?: 'default' | 'danger';
  children: ReactNode;
}

export function DropdownItem({
  onSelect,
  checked,
  disabled = false,
  tone = 'default',
  children,
}: DropdownItemProps) {
  const { close } = useDropdownContext('Item');
  const isRadio = checked !== undefined;

  function activate() {
    if (disabled) return;
    // Close first, so focus is back on the trigger before onSelect runs
    // (onSelect may open a Modal, which remembers the focused element).
    close();
    onSelect();
  }

  return (
    <div
      role={isRadio ? 'menuitemradio' : 'menuitem'}
      aria-checked={isRadio ? checked : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={-1} // focus is managed by the menu's arrow keys
      onClick={activate}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      }}
      className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-sm outline-none focus:bg-slate-100 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 dark:focus:bg-slate-800 ${
        tone === 'danger' ? 'text-red-700 dark:text-red-400' : ''
      }`}
    >
      {isRadio && (
        <span aria-hidden="true" className="w-4">
          {checked ? '✓' : ''}
        </span>
      )}
      {children}
    </div>
  );
}

export function DropdownSeparator() {
  return <div role="separator" className="my-1 border-t border-slate-200 dark:border-slate-700" />;
}
