import { Tab, TabPanel, TabsList, TabsRoot } from '@/shared/ui/tabs/Tabs';

/** Compound tabs: <Tabs> owns the selection; List, Tab and Panel read it from context. */
export const Tabs = Object.assign(TabsRoot, {
  List: TabsList,
  Tab: Tab,
  Panel: TabPanel,
});
