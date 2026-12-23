import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { LiveStatus } from '@/realtime/LiveStatus';

const meta = {
  title: 'NeoBank/LiveStatus',
  component: LiveStatus,
  args: { status: 'live' },
  argTypes: {
    status: { control: 'inline-radio', options: ['connecting', 'live', 'reconnecting', 'offline'] },
  },
} satisfies Meta<typeof LiveStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Live: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status', { name: 'Live updates: Live' })).toBeInTheDocument();
  },
};
export const Reconnecting: Story = { args: { status: 'reconnecting' } };
export const Offline: Story = { args: { status: 'offline' } };
