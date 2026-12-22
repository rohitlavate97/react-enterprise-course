import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useControllableState } from '@/shared/hooks/useControllableState';
import { TabsContext, panelId, tabId, useTabsContext } from '@/shared/ui/tabs/TabsContext';

interface TabsProps {
  /** Controlled selected tab. */
  value?: string;
  /** Initially selected tab when uncontrolled. */
  defaultValue: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

export function TabsRoot({ value, defaultValue, onValueChange, children }: TabsProps) {
  const [selected, select] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const baseId = useId();
  return <TabsContext value={{ value: selected, select, baseId }}>{children}</TabsContext>;
}

const NEXT_INDEX: Record<string, (index: number, count: number) => number> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_index, count) => count - 1,
};

interface TabsListProps {
  /** Accessible name for the tab list, e.g. "Overview sections". */
  label: string;
  children: ReactNode;
}

/**
 * The WAI-ARIA tabs pattern: Tab moves into the list (to the selected tab) and
 * out of it; arrow keys, Home and End move between tabs and select them.
 */
export function TabsList({ label, children }: TabsListProps) {
  const { select } = useTabsContext('List');
  const listRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const move = NEXT_INDEX[event.key];
    const list = listRef.current;
    if (!move || !list) return;
    // Read the tabs from the DOM in their rendered order: no registration needed.
    const tabs = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
    );
    const current = tabs.findIndex((tab) => tab === document.activeElement);
    const next = tabs[move(Math.max(current, 0), tabs.length)];
    if (!next) return;
    event.preventDefault(); // Home/End would otherwise scroll the page
    next.focus();
    const nextValue = next.dataset.value;
    if (nextValue !== undefined) select(nextValue); // automatic activation
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="flex gap-1 border-b border-slate-200 dark:border-slate-700"
    >
      {children}
    </div>
  );
}

interface TabProps {
  value: string;
  disabled?: boolean;
  children: ReactNode;
}

export function Tab({ value, disabled = false, children }: TabProps) {
  const { value: selected, select, baseId } = useTabsContext('Tab');
  const isSelected = value === selected;
  return (
    <button
      type="button"
      role="tab"
      id={tabId(baseId, value)}
      aria-controls={panelId(baseId, value)}
      aria-selected={isSelected}
      // Roving tabindex: only the selected tab is in the Tab order.
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      data-value={value}
      onClick={() => {
        select(value);
      }}
      className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-brand-600 disabled:opacity-40 ${
        isSelected
          ? 'border-brand-600 text-brand-700 dark:border-brand-400 dark:text-brand-300'
          : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
      }`}
    >
      {children}
    </button>
  );
}

interface TabPanelProps {
  value: string;
  children: ReactNode;
}

/** Every panel stays in the DOM (hidden when inactive), so aria-controls always resolves. */
export function TabPanel({ value, children }: TabPanelProps) {
  const { value: selected, baseId } = useTabsContext('Panel');
  return (
    <div
      role="tabpanel"
      id={panelId(baseId, value)}
      aria-labelledby={tabId(baseId, value)}
      hidden={value !== selected}
      // Focusable, so keyboard users can reach a panel with no controls in it.
      tabIndex={0}
      className="pt-4 focus-visible:outline-2 focus-visible:outline-brand-600"
    >
      {children}
    </div>
  );
}
