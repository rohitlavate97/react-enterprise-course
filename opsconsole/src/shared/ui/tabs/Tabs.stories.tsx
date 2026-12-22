import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Tabs } from '@/shared/ui/tabs';

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  args: { defaultValue: 'general', onValueChange: fn(), children: null },
  render: (args) => (
    <Tabs {...args}>
      <Tabs.List label="Settings sections">
        <Tabs.Tab value="general">General</Tabs.Tab>
        <Tabs.Tab value="security">Security</Tabs.Tab>
        <Tabs.Tab value="billing" disabled>
          Billing
        </Tabs.Tab>
        <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="general">Organisation name, time zone and language.</Tabs.Panel>
      <Tabs.Panel value="security">Password policy and two-factor authentication.</Tabs.Panel>
      <Tabs.Panel value="billing">Invoices and payment methods.</Tabs.Panel>
      <Tabs.Panel value="notifications">E-mail and Slack alerts.</Tabs.Panel>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const KeyboardNavigation: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}'); // skips disabled Billing
    await expect(canvas.getByRole('tab', { name: 'Notifications' })).toHaveFocus();
    await expect(canvas.getByRole('tabpanel', { name: 'Notifications' })).toBeVisible();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('notifications');
  },
};
