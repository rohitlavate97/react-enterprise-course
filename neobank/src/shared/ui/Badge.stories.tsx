import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '@/shared/ui/Badge';

const meta = {
  title: 'Design system/Badge',
  component: Badge,
  args: { children: 'Pending' },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every tone side by side: check contrast in both themes with the toolbar. */
export const AllTones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Posted</Badge>
      <Badge tone="accent">New</Badge>
      <Badge tone="positive">Completed</Badge>
      <Badge tone="warning">Pending</Badge>
      <Badge tone="negative">Failed</Badge>
    </div>
  ),
};
