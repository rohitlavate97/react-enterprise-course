import { composeStories } from '@storybook/react-vite';
import { describe, it } from 'vitest';
import * as ButtonStories from '@/shared/components/Button.stories';
import * as DataTableStories from '@/shared/ui/DataTable.stories';
import * as DropdownStories from '@/shared/ui/dropdown/Dropdown.stories';
import * as ModalStories from '@/shared/ui/modal/Modal.stories';
import * as AppShellStories from '@/shared/ui/shell/AppShell.stories';
import * as TabsStories from '@/shared/ui/tabs/Tabs.stories';
import * as WidgetBoundaryStories from '@/shared/ui/WidgetBoundary.stories';

/**
 * Portable stories: every story is rendered in Vitest, its play function runs,
 * and (through the a11y annotations in setup) axe checks it for violations.
 * Stories become tests at almost no extra cost.
 */
interface RunnableStory {
  run: () => Promise<void>;
}

function testStories(name: string, stories: Record<string, RunnableStory>) {
  describe(`${name} stories`, () => {
    it.each(Object.entries(stories))('%s', async (_story, Story) => {
      await Story.run();
    });
  });
}

testStories('Button', composeStories(ButtonStories));
testStories('DataTable', composeStories(DataTableStories));
testStories('Dropdown', composeStories(DropdownStories));
testStories('Modal', composeStories(ModalStories));
testStories('AppShell', composeStories(AppShellStories));
testStories('Tabs', composeStories(TabsStories));
testStories('WidgetBoundary', composeStories(WidgetBoundaryStories));
