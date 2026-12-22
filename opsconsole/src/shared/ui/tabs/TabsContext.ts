import { createContext, use } from 'react';

export interface TabsContextValue {
  value: string;
  select: (value: string) => void;
  /** Prefix for the ids that connect tabs and panels. */
  baseId: string;
}

export const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabsContext(part: string): TabsContextValue {
  const value = use(TabsContext);
  if (value === null) throw new Error(`<Tabs.${part}> must be used inside <Tabs>.`);
  return value;
}

/** Tab values become part of element ids, so keep them id-safe. */
export const tabId = (baseId: string, value: string) => `${baseId}-tab-${value}`;
export const panelId = (baseId: string, value: string) => `${baseId}-panel-${value}`;
